import { GeneratePackageXmlServicesFactory } from "../../../domain/services/generate-package-xml/generate-package-xml-services.factory.js";
import { GeneratePackageXmlUseCase } from "./generate-package-xml.usecase.js";
import { IGeneratePackageXmlUsecase } from "./i-generate-package-xml-usecase.js";

export class GeneratePackageXmlUsecaseFactory {
  public static create(): IGeneratePackageXmlUsecase {
    const service = GeneratePackageXmlServicesFactory.create();
    return new GeneratePackageXmlUseCase(service);
  }
}

export default GeneratePackageXmlUsecaseFactory;
