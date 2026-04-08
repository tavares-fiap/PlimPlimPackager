import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  ALL_METADATA_TYPES,
  METADATA_CATEGORIES,
  MetadataType,
} from "@/data/mockMetadata";

interface MetadataTypeSelectorProps {
  selectedTypes: MetadataType[];
  onSelectedTypesChange: (types: MetadataType[]) => void;
}

const MetadataTypeSelector = ({
  selectedTypes,
  onSelectedTypesChange,
}: MetadataTypeSelectorProps) => {
  const isAllSelected = ALL_METADATA_TYPES.every((t) =>
    selectedTypes.includes(t),
  );

  const triggerLabel = isAllSelected
    ? "Todos os tipos"
    : `${selectedTypes.length} tipos selecionados`;

  const toggleType = (type: MetadataType) => {
    if (selectedTypes.includes(type)) {
      onSelectedTypesChange(selectedTypes.filter((t) => t !== type));
    } else {
      onSelectedTypesChange([...selectedTypes, type]);
    }
  };

  const toggleCategory = (categoryTypes: MetadataType[]) => {
    const allSelected = categoryTypes.every((t) => selectedTypes.includes(t));
    if (allSelected) {
      onSelectedTypesChange(selectedTypes.filter((t) => !categoryTypes.includes(t)));
    } else {
      const toAdd = categoryTypes.filter((t) => !selectedTypes.includes(t));
      onSelectedTypesChange([...selectedTypes, ...toAdd]);
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          aria-label={triggerLabel}
          className="w-full justify-between bg-secondary border-border text-foreground hover:bg-secondary/80 font-normal"
        >
          <span>{triggerLabel}</span>
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-80 p-3 max-h-96 overflow-y-auto"
        align="start"
      >
        <div className="flex justify-between mb-3 pb-2 border-b border-border">
          <button
            type="button"
            onClick={() => onSelectedTypesChange(ALL_METADATA_TYPES)}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Selecionar todos
          </button>
          <button
            type="button"
            onClick={() => onSelectedTypesChange([])}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Limpar tudo
          </button>
        </div>

        <div className="space-y-4">
          {METADATA_CATEGORIES.map((category) => {
            const allCatSelected = category.types.every((t) =>
              selectedTypes.includes(t),
            );
            const someCatSelected = category.types.some((t) =>
              selectedTypes.includes(t),
            );
            const catChecked = allCatSelected
              ? true
              : someCatSelected
                ? "indeterminate"
                : false;

            return (
              <div key={category.label}>
                <div className="flex items-center gap-2 mb-1.5">
                  <Checkbox
                    id={`cat-${category.label}`}
                    checked={catChecked}
                    onCheckedChange={() => toggleCategory(category.types)}
                    aria-label={category.label}
                  />
                  <label
                    htmlFor={`cat-${category.label}`}
                    className="text-xs font-semibold text-foreground uppercase tracking-wider cursor-pointer"
                  >
                    {category.label}
                  </label>
                </div>
                <div className="ml-5 grid grid-cols-2 gap-1">
                  {category.types.map((type) => (
                    <div key={type} className="flex items-center gap-1.5">
                      <Checkbox
                        id={type}
                        checked={selectedTypes.includes(type)}
                        onCheckedChange={() => toggleType(type)}
                        aria-label={type}
                      />
                      <label
                        htmlFor={type}
                        className="text-xs text-muted-foreground cursor-pointer hover:text-foreground transition-colors"
                      >
                        {type}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default MetadataTypeSelector;
