import { GeneratePackageXmlServices } from "./generate-package-xml.services";
import { IGeneratePackageXmlServices } from "./i-generate-package-xml-services";

export class GeneratePackageXmlServicesFactory {
  public static create(): IGeneratePackageXmlServices {
    return new GeneratePackageXmlServices();
  }
}
