import { IGeneratePackageXmlUsecase } from "../../../application/usecase/generate-package-xml/i-generate-package-xml-usecase.js";
import { PackageItem } from "../../../domain/entities/dto/generate-package-xml.dto.js";
import { IGeneratepackageXmlController } from "./i-generate-package-xml-controller.js";

export class GeneratePackageXmlController implements IGeneratepackageXmlController {
  constructor(private readonly usecase: IGeneratePackageXmlUsecase) {}

  async execute(req: any, res: any): Promise<void> {
    const { items } = req.body || {};
    if (!this.isValidItems(items)) {
      res.status(400).json({ error: "items must be a non-empty array" });
      return;
    }

    const xml = await this.usecase.execute(items);
    res.json({ xml });
  }

  private isValidItems(items: unknown): items is PackageItem[] {
    if (!Array.isArray(items) || items.length === 0) {
      return false;
    }

    return items.every((item) => {
      if (!item || typeof item !== "object") {
        return false;
      }

      const packageItem = item as PackageItem;
      const hasType =
        typeof packageItem.type === "string" && packageItem.type.trim().length > 0;
      const hasMember = [
        packageItem.member,
        packageItem.fullName,
        packageItem.apiName,
      ].some((value) => typeof value === "string" && value.trim().length > 0);

      return hasType && hasMember;
    });
  }
}
