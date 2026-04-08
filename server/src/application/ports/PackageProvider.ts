import { PackageItem } from "../../domain/entities/dto/generate-package-xml.dto.js";

export interface PackageProvider {
  buildPackage(packageItems: PackageItem[]): Promise<string>;
}
