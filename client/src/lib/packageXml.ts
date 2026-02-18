import { MetadataItem } from "@/data/mockMetadata";

export function generatePackageXml(items: MetadataItem[]): string {
  const grouped: Record<string, string[]> = {};

  items.forEach((item) => {
    if (!grouped[item.type]) {
      grouped[item.type] = [];
    }
    grouped[item.type].push(item.apiName);
  });

  const typesXml = Object.entries(grouped)
    .map(
      ([type, members]) =>
        `    <types>\n${members.map((m) => `        <members>${m}</members>`).join("\n")}\n        <name>${type}</name>\n    </types>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<Package xmlns="http://soap.sforce.com/2006/04/metadata">
${typesXml}
    <version>59.0</version>
</Package>`;
}

export function downloadXml(content: string, filename = "package.xml") {
  const blob = new Blob([content], { type: "application/xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
