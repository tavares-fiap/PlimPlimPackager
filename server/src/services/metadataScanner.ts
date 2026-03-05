import type { Connection } from "jsforce";
import { chunk } from "../utils/collections.js";
import { normalizeDate } from "../utils/date-util.js";
import { MetadataScanFilters } from "../types/metadata.js";
import { MetadataComponent } from "../domain/metadata/entities/MetadataComponent.js";
import { MetadataScanFilter } from "../domain/metadata/entities/MetadataScanFilter.js";

function toArray(
  res: MetadataFileProperties[] | MetadataFileProperties | null,
) {
  if (!res) return [] as MetadataFileProperties[];
  return Array.isArray(res) ? res : [res];
}

export async function scanMetadata(
  conn: Connection,
  filters: MetadataScanFilters,
): Promise<MetadataComponent[]> {
  const types = filters.types.filter(Boolean);
  if (types.length === 0) return [];

  const batches = chunk(types, 3);
  const results: MetadataComponent[] = [];

  for (const batch of batches) {
    const queries: { type: string; folder?: string }[] = [];

    for (const type of batch) {
      queries.push({ type });
    }

    if (queries.length === 0) continue;

    const batchResults = await conn.metadata.list(queries);
    const items = toArray(batchResults);
    for (const item of items) {
      if (filters.matches(new MetadataComponent(item))) {
        results.push(item);
      }
    }
  }

  return results;
}
