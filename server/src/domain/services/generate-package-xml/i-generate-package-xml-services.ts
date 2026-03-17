import { PackageItem } from "../../entities/dto/generate-package-xml.dto.js";

export interface IGeneratePackageXmlServices {
  generatePackageXml(packageItems: PackageItem[]): Promise<string>;
}
