import type { FileProperties } from "jsforce/lib/api/metadata/schema";

export type MetadataScanFilters = {
  userName?: string;
  dateFrom?: string; // ISO
  dateTo?: string; // ISO
  types: string[];
};

export type MetadataFileProperties = Partial<FileProperties>;

export type MetadataComponentDto = {
  id: string;
  fullName: string;
  type: string;
  lastModifiedByName: string;
  lastModifiedDate: string;
  createdByName: string;
  createdDate: string;
};
