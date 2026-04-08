import { GeneratePackageXmlServices } from "./generate-package-xml.services.js";
import { IGeneratePackageXmlServices } from "./i-generate-package-xml-services.js";

export class GeneratePackageXmlServicesFactory {
  public static create(): IGeneratePackageXmlServices {
    return new GeneratePackageXmlServices();
  }
}
