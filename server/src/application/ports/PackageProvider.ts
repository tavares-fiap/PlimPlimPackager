import { PackageItem } from "../../domain/entities/dto/generate-package-xml.dto";

export interface PackageProvider {
  buildPackage(packageItems: PackageItem[]): Promise<string>;
}
