import { useState } from "react";
import { Search, CalendarIcon, ScanSearch } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { MetadataType, METADATA_TYPE_OPTIONS } from "@/data/mockMetadata";

interface FilterPanelProps {
  developerName: string;
  onDeveloperNameChange: (v: string) => void;
  dateRange: { from?: Date; to?: Date };
  onDateRangeChange: (range: { from?: Date; to?: Date }) => void;
  selectedTypes: MetadataType[];
  onSelectedTypesChange: (types: MetadataType[]) => void;
  authenticated: boolean;
  onConnect: () => void;
  onScan: () => void;
  scanning: boolean;
}

const typeColorMap: Record<MetadataType, string> = {
  ApexClass: "badge-type-apex",
  CustomField: "badge-type-field",
  Flow: "badge-type-flow",
  Layout: "badge-type-layout",
  CustomObject: "badge-type-object",
};

const FilterPanel = ({
  developerName,
  onDeveloperNameChange,
  dateRange,
  onDateRangeChange,
  selectedTypes,
  onSelectedTypesChange,
  authenticated,
  onConnect,
  onScan,
  scanning,
}: FilterPanelProps) => {
  const toggleType = (type: MetadataType) => {
    if (selectedTypes.includes(type)) {
      onSelectedTypesChange(selectedTypes.filter((t) => t !== type));
    } else {
      onSelectedTypesChange([...selectedTypes, type]);
    }
  };

  return (
    <div className="glass-surface rounded-lg p-5 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Developer Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Nome do Desenvolvedor
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Last Modified By..."
              value={developerName}
              onChange={(e) => onDeveloperNameChange(e.target.value)}
              className="pl-9 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {/* Date Range */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Período de Alteração
          </label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal bg-secondary border-border",
                  !dateRange.from && "text-muted-foreground",
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange.from ? (
                  dateRange.to ? (
                    <>
                      {format(dateRange.from, "dd/MM/yy", { locale: ptBR })} –{" "}
                      {format(dateRange.to, "dd/MM/yy", { locale: ptBR })}
                    </>
                  ) : (
                    format(dateRange.from, "dd/MM/yyyy", { locale: ptBR })
                  )
                ) : (
                  "Selecione o período"
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="range"
                selected={dateRange as any}
                onSelect={(range: any) => onDateRangeChange(range || {})}
                numberOfMonths={2}
                locale={ptBR}
                className="p-3 pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Metadata Types */}
        <div className="space-y-1.5 lg:col-span-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Tipos de Metadados
          </label>
          <div className="flex flex-wrap gap-2">
            {METADATA_TYPE_OPTIONS.map((type) => (
              <button
                key={type}
                onClick={() => toggleType(type)}
                className={cn(
                  "px-3 py-1.5 rounded-md text-xs font-medium transition-all border",
                  selectedTypes.includes(type)
                    ? `${typeColorMap[type]} border-current`
                    : "bg-secondary text-muted-foreground border-border hover:text-foreground",
                )}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button
          onClick={onConnect}
          variant="outline"
          className="border-border bg-secondary text-foreground hover:bg-secondary/80"
        >
          {authenticated ? "Reconectar" : "Conectar"}
        </Button>
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="inline-flex">
              <Button
                onClick={onScan}
                disabled={scanning || !authenticated}
                className="gradient-globo text-primary-foreground font-semibold px-6 hover:opacity-90 transition-opacity border-0"
              >
                <ScanSearch className="w-4 h-4 mr-2" />
                {scanning ? "Escaneando..." : "Escanear Org"}
              </Button>
            </span>
          </TooltipTrigger>
          {!authenticated && (
            <TooltipContent side="top">
              Conecte-se para escanear a org.
            </TooltipContent>
          )}
        </Tooltip>
      </div>
    </div>
  );
};

export default FilterPanel;
