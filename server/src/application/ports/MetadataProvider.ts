import { MetadataComponent } from "../../domain/metadata/entities/MetadataComponent.js";

export interface MetadataProvider {
  fetchMetadataByTypes(types: string[]): Promise<MetadataComponent[]>;
}
