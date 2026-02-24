import { useState, useMemo } from "react";
import { ArrowUpDown, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MetadataItem, MetadataType } from "@/data/mockMetadata";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ResultsTableProps {
  data: MetadataItem[];
  selectedIds: Set<string>;
  onSelectionChange: (ids: Set<string>) => void;
}

const typeClassMap: Record<MetadataType, string> = {
  ApexClass: "badge-type-apex",
  CustomField: "badge-type-field",
  Flow: "badge-type-flow",
  Layout: "badge-type-layout",
  CustomObject: "badge-type-object",
};

const ResultsTable = ({
  data,
  selectedIds,
  onSelectionChange,
}: ResultsTableProps) => {
  const [search, setSearch] = useState("");
  const [sortAsc, setSortAsc] = useState(false);

  const filtered = useMemo(() => {
    let items = data;
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (i) =>
          i.apiName.toLowerCase().includes(q) ||
          i.type.toLowerCase().includes(q) ||
          i.lastModifiedBy.toLowerCase().includes(q) ||
          i.createdBy.toLowerCase().includes(q),
      );
    }
    items = [...items].sort((a, b) => {
      const da = new Date(a.date).getTime();
      const db = new Date(b.date).getTime();
      return sortAsc ? da - db : db - da;
    });
    return items;
  }, [data, search, sortAsc]);

  const allSelected =
    filtered.length > 0 && filtered.every((i) => selectedIds.has(i.id));

  const toggleAll = () => {
    if (allSelected) {
      const next = new Set(selectedIds);
      filtered.forEach((i) => next.delete(i.id));
      onSelectionChange(next);
    } else {
      const next = new Set(selectedIds);
      filtered.forEach((i) => next.add(i.id));
      onSelectionChange(next);
    }
  };

  const toggleOne = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectionChange(next);
  };

  return (
    <div className="glass-surface rounded-lg overflow-hidden">
      <div className="p-4 border-b border-border flex items-center gap-3">
        <Search className="w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Busca rápida por API Name, tipo ou desenvolvedor..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-secondary border-border text-foreground placeholder:text-muted-foreground"
        />
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {filtered.length} resultado{filtered.length !== 1 && "s"}
        </span>
      </div>

      <Table>
        <TableHeader>
          <TableRow className="border-border hover:bg-transparent">
            <TableHead className="w-10">
              <Checkbox checked={allSelected} onCheckedChange={toggleAll} />
            </TableHead>
            <TableHead className="text-muted-foreground text-xs uppercase tracking-wider">
              API Name
            </TableHead>
            <TableHead className="text-muted-foreground text-xs uppercase tracking-wider">
              Tipo
            </TableHead>
            <TableHead className="text-muted-foreground text-xs uppercase tracking-wider">
              Status
            </TableHead>
            <TableHead className="text-muted-foreground text-xs uppercase tracking-wider">
              Modified By
            </TableHead>
            <TableHead className="text-muted-foreground text-xs uppercase tracking-wider">
              Created By
            </TableHead>
            <TableHead
              className="text-muted-foreground text-xs uppercase tracking-wider cursor-pointer select-none"
              onClick={() => setSortAsc(!sortAsc)}
            >
              <span className="flex items-center gap-1">
                Data
                <ArrowUpDown className="w-3 h-3" />
              </span>
            </TableHead>
            <TableHead className="text-muted-foreground text-xs uppercase tracking-wider">
              Component ID
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.map((item) => (
            <TableRow
              key={item.id}
              className="border-border hover:bg-accent/50 transition-colors cursor-pointer"
              onClick={() => toggleOne(item.id)}
            >
              <TableCell onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={selectedIds.has(item.id)}
                  onCheckedChange={() => toggleOne(item.id)}
                />
              </TableCell>
              <TableCell className="font-mono text-sm text-foreground">
                {item.apiName}
              </TableCell>
              <TableCell>
                <span
                  className={`inline-block px-2.5 py-1 rounded-md text-xs font-medium ${typeClassMap[item.type]}`}
                >
                  {item.type}
                </span>
              </TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className={`text-xs ${
                    item.status === "Created"
                      ? "border-globo-green/40 text-globo-green"
                      : "border-globo-amber/40 text-globo-amber"
                  }`}
                >
                  {item.status}
                </Badge>
              </TableCell>
              <TableCell className="text-sm text-secondary-foreground">
                {item.lastModifiedBy}
              </TableCell>
              <TableCell className="text-sm text-secondary-foreground">
                {item.createdBy}
              </TableCell>
              <TableCell className="text-sm text-secondary-foreground">
                {format(new Date(item.date), "dd/MM/yyyy HH:mm", {
                  locale: ptBR,
                })}
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {item.componentId}
              </TableCell>
            </TableRow>
          ))}
          {filtered.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={7}
                className="text-center py-12 text-muted-foreground"
              >
                Nenhum metadado encontrado.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default ResultsTable;
