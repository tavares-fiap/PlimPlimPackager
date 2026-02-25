import { MetadataComponent } from "../../domain/metadata/entities/MetadataComponent";
import { MetadataScanFilter } from "../../domain/metadata/entities/MetadataScanFilter";

export interface MetadataProvider {
  fetchMetadataByTypes(types: string[]): Promise<MetadataComponent[]>;
}
