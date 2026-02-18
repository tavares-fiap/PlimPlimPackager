import type { Connection, MetadataFileProperties } from "jsforce";
import { chunk } from "../utils/collections.js";

export type MetadataScanFilters = {
  lastModifiedByName?: string;
  dateFrom?: string; // ISO
  dateTo?: string; // ISO
  types: string[];
};

const FOLDER_BASED_TYPES = new Set(["Report", "Dashboard"]);
const FOLDER_TYPE_MAP: Record<string, string> = {
  Report: "ReportFolder",
  Dashboard: "DashboardFolder"
};

const UNFILED_FOLDERS = ["unfiled$public", "unfiled$private"];

function normalizeDate(value?: string): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function matchesFilters(item: MetadataFileProperties, filters: MetadataScanFilters): boolean {
  if (filters.lastModifiedByName) {
    const name = item.lastModifiedByName || "";
    if (!name.toLowerCase().includes(filters.lastModifiedByName.toLowerCase())) {
      return false;
    }
  }

  const from = normalizeDate(filters.dateFrom);
  const to = normalizeDate(filters.dateTo);

  if (from || to) {
    const itemDate = item.lastModifiedDate ? new Date(item.lastModifiedDate) : null;
    if (!itemDate || Number.isNaN(itemDate.getTime())) return false;
    if (from && itemDate < from) return false;
    if (to && itemDate > to) return false;
  }

  return true;
}

async function listFolders(conn: Connection, folderType: string) {
  const res = await conn.metadata.list([{ type: folderType }]);
  if (!res) return [];
  const items = Array.isArray(res) ? res : [res];
  return items
    .map((item) => item.fullName)
    .filter((name): name is string => Boolean(name));
}

function toArray(res: MetadataFileProperties[] | MetadataFileProperties | null) {
  if (!res) return [] as MetadataFileProperties[];
  return Array.isArray(res) ? res : [res];
}

export async function scanMetadata(
  conn: Connection,
  filters: MetadataScanFilters
): Promise<MetadataFileProperties[]> {
  const types = filters.types.filter(Boolean);
  if (types.length === 0) return [];

  const batches = chunk(types, 3);
  const results: MetadataFileProperties[] = [];

  for (const batch of batches) {
    const queries: { type: string; folder?: string }[] = [];

    for (const type of batch) {
      if (FOLDER_BASED_TYPES.has(type)) {
        const folderType = FOLDER_TYPE_MAP[type];
        const folderNames = await listFolders(conn, folderType);
        if (folderNames.length === 0) {
          for (const folder of UNFILED_FOLDERS) {
            queries.push({ type, folder });
          }
        } else {
          for (const folder of folderNames) {
            queries.push({ type, folder });
          }
          for (const folder of UNFILED_FOLDERS) {
            queries.push({ type, folder });
          }
        }
      } else {
        queries.push({ type });
      }
    }

    if (queries.length === 0) continue;

    const batchResults = await conn.metadata.list(queries);
    const items = toArray(batchResults);
    for (const item of items) {
      if (matchesFilters(item, filters)) {
        results.push(item);
      }
    }
  }

  return results;
}
