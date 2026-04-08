import { PackageItem } from "../../../domain/entities/dto/generate-package-xml.dto.js";
import { IGeneratePackageXmlServices } from "../../../domain/services/generate-package-xml/i-generate-package-xml-services.js";

export class GeneratePackageXmlUseCase {
  constructor(
    private readonly generatePackageXmlServices: IGeneratePackageXmlServices,
  ) {}
  async execute(packageItems: PackageItem[]): Promise<string> {
    return this.generatePackageXmlServices.generatePackageXml(packageItems);
  }
}
