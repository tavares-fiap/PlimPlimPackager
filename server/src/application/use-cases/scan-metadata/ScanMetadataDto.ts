export type ScanMetadataFilterDto = {
  readonly types: string[];
  readonly userName?: string;
  readonly startDate: Date;
  readonly endDate: Date;
};
