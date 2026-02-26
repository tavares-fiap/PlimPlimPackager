import { MetadataComponent } from "../../domain/metadata/entities/MetadataComponent";

export interface MetadataProvider {
  fetchMetadataByTypes(types: string[]): Promise<MetadataComponent[]>;
}
