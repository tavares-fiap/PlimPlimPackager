import GeneratePackageXmlUsecaseFactory from "../../../application/usecase/generate-package-xml/generate-package-xml-usecase.factory.js";
import { GeneratePackageXmlController } from "./generate-package-xml.controller.js";

export class GeneratePackageXmlControllerFactory {
  public static create() {
    const usecase = GeneratePackageXmlUsecaseFactory.create();
    return new GeneratePackageXmlController(usecase);
  }
}
