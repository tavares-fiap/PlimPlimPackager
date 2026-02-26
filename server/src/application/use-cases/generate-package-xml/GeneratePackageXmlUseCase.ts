import { PackageProvider } from "../../ports/PackageProvider";
import { PackageItem } from "./GeneratePackageXmlDto";

export class GeneratePackageXmlUseCase {
  constructor(private readonly packageProvider: PackageProvider) {}

  async execute(packageItems: PackageItem[]): Promise<string> {
    return this.packageProvider.buildPackage(packageItems);
  }
}
