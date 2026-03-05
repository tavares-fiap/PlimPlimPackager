import { PackageItem } from "../../entities/dto/generate-package-xml.dto";

export interface IGeneratePackageXmlServices {
  generatePackageXml(packageItems: PackageItem[]): Promise<string>;
}
