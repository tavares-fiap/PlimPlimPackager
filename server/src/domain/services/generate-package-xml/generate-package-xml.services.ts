import { create } from "xmlbuilder2";
import { PackageItem } from "../../entities/dto/generate-package-xml.dto.js";
import { IGeneratePackageXmlServices } from "./i-generate-package-xml-services.js";
import { env } from "../../../utils/env.js";

export class GeneratePackageXmlServices implements IGeneratePackageXmlServices {
  generatePackageXml(packageItems: PackageItem[]): Promise<string> {
    const grouped = new Map<string, Set<string>>();

    for (const item of packageItems) {
      const type = item.type?.trim();
      const member = this.normalizeMember(item)?.trim();
      if (!type || !member) continue;

      if (!grouped.has(type)) {
        grouped.set(type, new Set());
      }
      grouped.get(type)!.add(member);
    }

    const sortedTypes = Array.from(grouped.keys()).sort((a, b) =>
      a.localeCompare(b),
    );

    const doc = create({ version: "1.0", encoding: "UTF-8" }).ele("Package", {
      xmlns: "http://soap.sforce.com/2006/04/metadata",
    });

    for (const type of sortedTypes) {
      const members = Array.from(grouped.get(type) || []).sort((a, b) =>
        a.localeCompare(b),
      );
      const typeEl = doc.ele("types");
      for (const member of members) {
        typeEl.ele("members").txt(member).up();
      }
      typeEl.ele("name").txt(type).up();
      typeEl.up();
    }

    doc.ele("version").txt(env.sfApiVersion).up();

    return Promise.resolve(doc.end({ prettyPrint: true }));
  }

  private normalizeMember(item: PackageItem): string | null {
    return item.member || item.fullName || item.apiName || null;
  }
}
