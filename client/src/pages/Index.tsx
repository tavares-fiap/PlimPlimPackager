import { useState, useMemo, useEffect, useCallback } from "react";
import P3Header from "@/components/P3Header";
import FilterPanel from "@/components/FilterPanel";
import ResultsTable from "@/components/ResultsTable";
import ResultsTableSkeleton from "@/components/ResultsTableSkeleton";
import ScanProgress from "@/components/ScanProgress";
import FloatingFooter from "@/components/FloatingFooter";
import {
  MetadataItem,
  MetadataType,
  METADATA_TYPE_OPTIONS,
} from "@/data/mockMetadata";
import { downloadXml } from "@/lib/packageXml";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const { toast } = useToast();

  const [data, setData] = useState<MetadataItem[]>([]);
  const [authenticated, setAuthenticated] = useState(false);
  const [instanceUrl, setInstanceUrl] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);

  // Filters
  const [developerName, setDeveloperName] = useState("");
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
  const [selectedTypes, setSelectedTypes] = useState<MetadataType[]>([
    ...METADATA_TYPE_OPTIONS,
  ]);

  // Selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Filtered data
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      if (
        developerName &&
        !item.lastModifiedBy
          .toLowerCase()
          .includes(developerName.toLowerCase()) &&
        !item.createdBy.toLowerCase().includes(developerName.toLowerCase())
      ) {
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

  const checkSession = useCallback(async () => {
    try {
      const res = await fetch("/api/session", {
        credentials: "include",
      });
      if (!res.ok) {
        setAuthenticated(false);
        setInstanceUrl(null);
        return false;
      }
      const payload = await res.json();
      const isAuthenticated = Boolean(payload.authenticated);
      setAuthenticated(isAuthenticated);
      setInstanceUrl(isAuthenticated ? payload.instanceUrl || null : null);
      return isAuthenticated;
    } catch (error) {
      console.error(error);
      setAuthenticated(false);
      setInstanceUrl(null);
      return false;
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const run = async () => {
      const isAuthenticated = await checkSession();
      if (!isMounted) return;
      const params = new URLSearchParams(window.location.search);
      if (params.get("login") === "success") {
        if (isAuthenticated) {
          toast({
            title: "Login realizado",
            description: "Você já pode escanear a org.",
          });
        }
        window.history.replaceState(
          {},
          document.title,
          window.location.pathname,
        );
      }
    };
    run();
    return () => {
      isMounted = false;
    };
  }, [checkSession, toast]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        checkSession();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [checkSession]);

  const handleConnect = () => {
    window.location.href = "/auth/login";
  };

  const instanceLabel = useMemo(() => {
    if (!instanceUrl) return null;
    try {
      const host = new URL(instanceUrl).hostname;
      return host.split(".")[0] || null;
    } catch {
      return null;
    }
  }, [instanceUrl]);

  const handleScan = async () => {
    if (!authenticated) {
      toast({
        title: "Conecte-se para escanear",
        description: "Clique em Conectar para autenticar no Salesforce.",
      });
      return;
    }

    const today = new Date();

    if (
      dateRange.from &&
      !dateRange.to &&
      Math.abs(today.getTime() - dateRange.from.getTime()) >
        90 * 24 * 60 * 60 * 1000
    ) {
      toast({
        title: "Período muito longo",
        description:
          "A data de início muito antiga. Caso queira uma data de início mais antiga, defina uma data final com range máximo de 90 dias, ou deixe o campo vazio para usar a data máxima permitida (90 dias atrás)",
        variant: "destructive",
      });
      return;
    }

    if (
      dateRange.from &&
      dateRange.to &&
      Math.abs(dateRange.to.getTime() - dateRange.from.getTime()) >
        90 * 24 * 60 * 60 * 1000
    ) {
      toast({
        title: "Período muito longo",
        description: "O período máximo permitido é de 90 dias.",
        variant: "destructive",
      });
      return;
    }

    const maxRange = new Date();
    maxRange.setDate(maxRange.getDate() - 90);

    setScanning(true);
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          types: selectedTypes,
          userName: developerName || undefined,
          dateFrom: dateRange.from
            ? dateRange.from.toISOString()
            : maxRange.toISOString(),
          dateTo: dateRange.to
            ? dateRange.to.toISOString()
            : today.toISOString(),
        }),
      });

      if (res.status === 401) {
        setAuthenticated(false);
        setInstanceUrl(null);
        toast({
          title: "Sessão expirada",
          description: "Clique em Conectar para autenticar novamente.",
        });
        return;
      }

      if (!res.ok) {
        throw new Error("Falha ao escanear a org.");
      }

      const payload = await res.json();
      const items = Array.isArray(payload.items) ? payload.items : [];

      const mapped: MetadataItem[] = items.map((item: any) => {
        const createdDate = item.createdDate
          ? new Date(item.createdDate)
          : null;
        const modifiedDate = item.lastModifiedDate
          ? new Date(item.lastModifiedDate)
          : null;
        const status =
          createdDate &&
          modifiedDate &&
          createdDate.getTime() === modifiedDate.getTime()
            ? "Created"
            : "Changed";

        return {
          id: item.id || `${item.type}:${item.fullName}`,
          apiName: item.fullName || item.apiName || item.member || "Unknown",
          type: item.type as MetadataType,
          status,
          lastModifiedBy: item.lastModifiedByName || "Unknown",
          createdBy: item.createdByName || "Unknown",
          date:
            item.lastModifiedDate ||
            item.createdDate ||
            new Date().toISOString(),
          componentId: item.id || "-",
        };
      });

      setSelectedIds(new Set());
      setData(mapped);
      toast({
        title: "Scan concluído",
        description: `${mapped.length} componentes encontrados na org.`,
      });
    } catch (error) {
      console.error(error);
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
        description:
          "Selecione ao menos um componente para gerar o package.xml.",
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
        setAuthenticated(false);
        setInstanceUrl(null);
        toast({
          title: "Sessão expirada",
          description: "Clique em Conectar para autenticar novamente.",
        });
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
      <P3Header authenticated={authenticated} instanceLabel={instanceLabel} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        <FilterPanel
          developerName={developerName}
          onDeveloperNameChange={setDeveloperName}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          selectedTypes={selectedTypes}
          onSelectedTypesChange={setSelectedTypes}
          authenticated={authenticated}
          onConnect={handleConnect}
          onScan={handleScan}
          scanning={scanning}
        />

        {scanning ? <ScanProgress /> : null}

        {scanning ? (
          <ResultsTableSkeleton />
        ) : (
          <ResultsTable
            data={filteredData}
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
          />
        )}
      </main>

      <FloatingFooter
        selectedCount={selectedIds.size}
        onGenerate={handleGenerate}
      />
    </div>
  );
};

export default Index;
