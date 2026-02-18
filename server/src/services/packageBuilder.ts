import { create } from "xmlbuilder2";
import { env } from "../utils/env.js";

export type PackageItem = {
  type: string;
  member?: string;
  fullName?: string;
  apiName?: string;
};

function normalizeMember(item: PackageItem): string | null {
  return item.member || item.fullName || item.apiName || null;
}

export function buildPackageXml(items: PackageItem[]): string {
  const grouped = new Map<string, Set<string>>();

  for (const item of items) {
    const type = item.type?.trim();
    const member = normalizeMember(item)?.trim();
    if (!type || !member) continue;

    if (!grouped.has(type)) {
      grouped.set(type, new Set());
    }
    grouped.get(type)!.add(member);
  }

  const sortedTypes = Array.from(grouped.keys()).sort((a, b) => a.localeCompare(b));

  const doc = create({ version: "1.0", encoding: "UTF-8" })
    .ele("Package", { xmlns: "http://soap.sforce.com/2006/04/metadata" });

  for (const type of sortedTypes) {
    const members = Array.from(grouped.get(type) || []).sort((a, b) => a.localeCompare(b));
    const typeEl = doc.ele("types");
    for (const member of members) {
      typeEl.ele("members").txt(member).up();
    }
    typeEl.ele("name").txt(type).up();
    typeEl.up();
  }

  doc.ele("version").txt(env.sfApiVersion).up();

  return doc.end({ prettyPrint: true });
}
