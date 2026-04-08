import { PackageItem } from "../../../domain/entities/dto/generate-package-xml.dto.js";

export interface IGeneratePackageXmlUsecase {
  execute(packageItems: PackageItem[]): Promise<string>;
}
