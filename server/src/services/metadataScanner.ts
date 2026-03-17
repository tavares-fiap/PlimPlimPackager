import type { Connection } from "jsforce";
import { chunk } from "../utils/collections.js";
import { normalizeDate } from "../utils/date-util.js";
import type {
  MetadataComponentDto,
  MetadataFileProperties,
  MetadataScanFilters,
} from "../types/metadata.js";
import type { MetadataComponentProps } from "../domain/metadata/entities/MetadataComponent.js";

function toArray(
  res: MetadataFileProperties[] | MetadataFileProperties | null,
): MetadataFileProperties[] {
  if (!res) return [];
  return Array.isArray(res) ? res : [res];
}

function toValidDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function mapMetadataFilePropertiesToComponentProps(
  file: MetadataFileProperties,
): MetadataComponentProps {
  const type = file.type ?? "UnknownType";
  const fullName = file.fullName ?? "UnknownName";
  const createdDate =
    toValidDate(file.createdDate) ??
    toValidDate(file.lastModifiedDate) ??
    new Date(0);
  const lastModifiedDate =
    toValidDate(file.lastModifiedDate) ?? toValidDate(file.createdDate) ?? new Date(0);

  return {
    id: file.id ?? `${type}:${fullName}`,
    fullName,
    type,
    createdByName: file.createdByName ?? "Unknown",
    createdDate,
    lastModifiedByName: file.lastModifiedByName ?? file.createdByName ?? "Unknown",
    lastModifiedDate,
  };
}

function matchesMetadataScanFilters(
  item: MetadataComponentProps,
  filters: MetadataScanFilters,
): boolean {
  if (
    filters.userName &&
    !item.lastModifiedByName
      .toLowerCase()
      .includes(filters.userName.toLowerCase()) &&
    !item.createdByName.toLowerCase().includes(filters.userName.toLowerCase())
  ) {
    return false;
  }

  const itemDate = item.lastModifiedDate ?? item.createdDate;
  const from = normalizeDate(filters.dateFrom);
  const to = normalizeDate(filters.dateTo);

  if (!itemDate || Number.isNaN(itemDate.getTime())) {
    return false;
  }

  if (from && itemDate < from) {
    return false;
  }

  if (to && itemDate > to) {
    return false;
  }

  return true;
}

function toMetadataComponentDto(item: MetadataComponentProps): MetadataComponentDto {
  return {
    ...item,
    createdDate: item.createdDate.toISOString(),
    lastModifiedDate: item.lastModifiedDate.toISOString(),
  };
}

export async function scanMetadata(
  conn: Connection,
  filters: MetadataScanFilters,
): Promise<MetadataComponentDto[]> {
  const types = filters.types.filter(Boolean);
  if (types.length === 0) return [];

  const batches = chunk(types, 3);
  const results: MetadataComponentDto[] = [];

  for (const batch of batches) {
    const queries = batch.map((type) => ({ type }));
    if (queries.length === 0) continue;

    const batchResults = await conn.metadata.list(queries);
    const items = toArray(batchResults);

    for (const item of items) {
      const mapped = mapMetadataFilePropertiesToComponentProps(item);
      if (matchesMetadataScanFilters(mapped, filters)) {
        results.push(toMetadataComponentDto(mapped));
      }
    }
  }

  return results;
}
