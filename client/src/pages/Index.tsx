import { useState, useMemo } from "react";
import P3Header from "@/components/P3Header";
import FilterPanel from "@/components/FilterPanel";
import ResultsTable from "@/components/ResultsTable";
import FloatingFooter from "@/components/FloatingFooter";
import { MetadataItem, MetadataType, METADATA_TYPE_OPTIONS } from "@/data/mockMetadata";
import { downloadXml } from "@/lib/packageXml";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const { toast } = useToast();

  const [data, setData] = useState<MetadataItem[]>([]);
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
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          types: selectedTypes,
          lastModifiedByName: developerName || undefined,
          dateFrom: dateRange.from ? dateRange.from.toISOString() : undefined,
          dateTo: dateRange.to ? dateRange.to.toISOString() : undefined,
        }),
      });

      if (res.status === 401) {
        window.location.href = "/auth/login";
        return;
      }

      if (!res.ok) {
        throw new Error("Falha ao escanear a org.");
      }

      const payload = await res.json();
      const items = Array.isArray(payload.items) ? payload.items : [];

      const mapped: MetadataItem[] = items.map((item: any) => {
        const createdDate = item.createdDate ? new Date(item.createdDate) : null;
        const modifiedDate = item.lastModifiedDate ? new Date(item.lastModifiedDate) : null;
        const status =
          createdDate && modifiedDate && createdDate.getTime() === modifiedDate.getTime()
            ? "Created"
            : "Changed";

        return {
          id: item.id || `${item.type}:${item.fullName}`,
          apiName: item.fullName || item.apiName || item.member || "Unknown",
          type: item.type as MetadataType,
          status,
          lastModifiedBy: item.lastModifiedByName || item.createdByName || "Unknown",
          date: item.lastModifiedDate || item.createdDate || new Date().toISOString(),
          componentId: item.id || "-",
        };
      });

      setSelectedIds(new Set());
      setData(mapped);
      setConnected(true);
      toast({
        title: "Scan concluído",
        description: `${mapped.length} componentes encontrados na org.`,
      });
    } catch (error) {
      console.error(error);
      setConnected(false);
      toast({
        title: "Erro ao escanear",
        description: "Não foi possível obter os metadados da org.",
        variant: "destructive",
      });
    } finally {
      setScanning(false);
    }
  };

  const handleGenerate = async () => {
    const selected = data.filter((item) => selectedIds.has(item.id));
    if (selected.length === 0) {
      toast({
        title: "Nenhum item selecionado",
        description: "Selecione ao menos um componente para gerar o package.xml.",
      });
      return;
    }

    try {
      const res = await fetch("/api/generate-xml", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          items: selected.map((item) => ({
            type: item.type,
            member: item.apiName,
          })),
        }),
      });

      if (res.status === 401) {
        window.location.href = "/auth/login";
        return;
      }

      if (!res.ok) {
        throw new Error("Falha ao gerar o package.xml.");
      }

      const payload = await res.json();
      downloadXml(payload.xml);
      toast({
        title: "package.xml gerado!",
        description: `Download iniciado com ${selected.length} componente${selected.length !== 1 ? "s" : ""}.`,
      });
    } catch (error) {
      console.error(error);
      toast({
        title: "Erro ao gerar XML",
        description: "Não foi possível gerar o package.xml.",
        variant: "destructive",
      });
    }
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
