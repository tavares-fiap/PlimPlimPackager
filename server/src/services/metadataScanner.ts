import type { Connection } from "jsforce";
import type { MetadataFileProperties } from "jsforce";
import { chunk } from "../utils/collections.js";
import { normalizeDate } from "../utils/date-util.js";
import { MetadataScanFilters } from "../types/metadata.js";

function matchesFilters(
  item: MetadataFileProperties,
  filters: MetadataScanFilters,
): boolean {
  if (filters.userName) {
    const lastModifiedByName = item.lastModifiedByName || "";
    const createdByName = item.createdByName || "";
    if (
      !lastModifiedByName
        .toLowerCase()
        .includes(filters.userName.toLowerCase()) &&
      !createdByName.toLowerCase().includes(filters.userName.toLowerCase())
    ) {
      return false;
    }
  }

  const from = normalizeDate(filters.dateFrom);
  const to = normalizeDate(filters.dateTo);

  if (from || to) {
    const itemModifiedDate = item.lastModifiedDate
      ? new Date(item.lastModifiedDate)
      : null;
    const itemCreatedDate = item.createdDate
      ? new Date(item.createdDate)
      : null;
    // Usa a data mais recente para filtro. (Ex: Se Luiz criou objeto em 1850, mas Aleixo mexeu no objeto em 2020, esse objeto passa, 
    // devemos colocar o lastmodifiedname no front.)
      const itemDate = itemModifiedDate || itemCreatedDate;
    if (!itemDate || Number.isNaN(itemDate.getTime())) return false;
    if (from && itemDate < from) return false;
    if (to && itemDate > to) return false;
  }
  return true;
}

function toArray(
  res: MetadataFileProperties[] | MetadataFileProperties | null,
) {
  if (!res) return [] as MetadataFileProperties[];
  return Array.isArray(res) ? res : [res];
}

export async function scanMetadata(
  conn: Connection,
  filters: MetadataScanFilters,
): Promise<MetadataFileProperties[]> {
  const types = filters.types.filter(Boolean);
  if (types.length === 0) return [];

  const batches = chunk(types, 3);
  const results: MetadataFileProperties[] = [];

  for (const batch of batches) {
    const queries: { type: string; folder?: string }[] = [];

    for (const type of batch) {
      queries.push({ type });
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
