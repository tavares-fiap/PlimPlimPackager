import { PackageItem } from "../use-cases/generate-package-xml/GeneratePackageXmlDto";

export interface PackageProvider {
  buildPackage(packageItems: PackageItem[]): Promise<string>;
}
