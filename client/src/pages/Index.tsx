import { useState, useMemo } from "react";
import P3Header from "@/components/P3Header";
import FilterPanel from "@/components/FilterPanel";
import ResultsTable from "@/components/ResultsTable";
import FloatingFooter from "@/components/FloatingFooter";
import { mockMetadata, MetadataItem, MetadataType, METADATA_TYPE_OPTIONS } from "@/data/mockMetadata";
import { generatePackageXml, downloadXml } from "@/lib/packageXml";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const { toast } = useToast();

  // State — ready to swap mock for API fetch
  const [data, setData] = useState<MetadataItem[]>(mockMetadata);
  const [connected, setConnected] = useState(false);
  const [scanning, setScanning] = useState(false);

  // Filters
  const [developerName, setDeveloperName] = useState("");
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
  const [selectedTypes, setSelectedTypes] = useState<MetadataType[]>([...METADATA_TYPE_OPTIONS]);

  // Selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Filtered data
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      if (developerName && !item.lastModifiedBy.toLowerCase().includes(developerName.toLowerCase())) {
        return false;
      }
      if (!selectedTypes.includes(item.type)) {
        return false;
      }
      if (dateRange.from) {
        const itemDate = new Date(item.date);
        if (itemDate < dateRange.from) return false;
        if (dateRange.to && itemDate > dateRange.to) return false;
      }
      return true;
    });
  }, [data, developerName, selectedTypes, dateRange]);

  const handleScan = async () => {
    setScanning(true);
    setConnected(false);
    // Simulate API call — replace with fetch() to your backend
    await new Promise((r) => setTimeout(r, 1500));
    setData(mockMetadata);
    setConnected(true);
    setScanning(false);
    toast({
      title: "Scan concluído",
      description: `${mockMetadata.length} componentes encontrados na org.`,
    });
  };

  const handleGenerate = () => {
    const selected = data.filter((item) => selectedIds.has(item.id));
    const xml = generatePackageXml(selected);
    downloadXml(xml);
    toast({
      title: "package.xml gerado!",
      description: `Download iniciado com ${selected.length} componente${selected.length !== 1 ? "s" : ""}.`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <P3Header connected={connected} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        <FilterPanel
          developerName={developerName}
          onDeveloperNameChange={setDeveloperName}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          selectedTypes={selectedTypes}
          onSelectedTypesChange={setSelectedTypes}
          onScan={handleScan}
          scanning={scanning}
        />

        <ResultsTable
          data={filteredData}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
        />
      </main>

      <FloatingFooter selectedCount={selectedIds.size} onGenerate={handleGenerate} />
    </div>
  );
};

export default Index;
