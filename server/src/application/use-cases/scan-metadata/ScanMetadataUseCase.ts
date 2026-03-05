import { MetadataComponent } from "../../../domain/metadata/entities/MetadataComponent";
import { MetadataScanFilter } from "../../../domain/metadata/entities/MetadataScanFilter";
import { DateRange } from "../../../domain/metadata/value-objects/DateRange";
import { InvalidMaxDateRangeError } from "../../../domain/shared/errors/DomainError";
import { MetadataProvider } from "../../ports/MetadataProvider";
import { ScanMetadataFilterDto } from "../../dto/scan-metadata.dto";

export class ScanMetadata {
  constructor(private readonly metadataProvider: MetadataProvider) {}

  async execute(dto: ScanMetadataFilterDto): Promise<MetadataComponent[]> {
    const fetchedMetadata = await this.metadataProvider.fetchMetadataByTypes(
      dto.types,
    );
    const scanFilter = this.createScanFilter(dto);
    return this.filterMetadata(scanFilter, fetchedMetadata);
  }

  filterMetadata(
    scanFilter: MetadataScanFilter,
    metadata: MetadataComponent[],
  ): MetadataComponent[] {
    return metadata.filter((item) => scanFilter.matches(item));
  }

  createScanFilter(dto: ScanMetadataFilterDto): MetadataScanFilter {
    const dateRange = DateRange.create(dto.startDate, dto.endDate);
    if (dateRange.diffInDays() > 90) throw new InvalidMaxDateRangeError(90);
    return new MetadataScanFilter({
      userName: dto.userName,
      dateRange,
    });
  }
}
