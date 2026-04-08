# Expand Metadata Types Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expandir os tipos de metadata disponíveis para filtragem de 5 para 23 tipos comuns do Salesforce, organizados por categoria em um popover de seleção.

**Architecture:** Atualizar `mockMetadata.ts` para definir categorias com `badgeClass` por categoria; criar `MetadataTypeSelector` (popover Radix com checkboxes agrupados por categoria); substituir o bloco de botões do `FilterPanel`; exportar `getBadgeClass` para uso no `ResultsTable`. Nenhuma mudança no backend.

**Tech Stack:** React 18, TypeScript, Vitest, @testing-library/react, Radix UI (Popover, Checkbox), Tailwind CSS / shadcn

---

## Arquivos afetados

| Ação | Arquivo |
|------|---------|
| Modificar | `client/src/data/mockMetadata.ts` |
| Modificar | `client/src/index.css` |
| **Criar** | `client/src/components/MetadataTypeSelector.tsx` |
| **Criar** | `client/src/test/MetadataTypeSelector.test.tsx` |
| Modificar | `client/src/components/FilterPanel.tsx` |
| Modificar | `client/src/components/ResultsTable.tsx` |
| Modificar | `client/src/pages/Index.tsx` |

---

## Task 1: Atualizar data layer (`mockMetadata.ts`)

**Files:**
- Modify: `client/src/data/mockMetadata.ts`

- [ ] **Step 1: Substituir o conteúdo de `mockMetadata.ts`**

Substituir o arquivo inteiro pelo seguinte conteúdo (mantendo os mocks comentados ao final):

```ts
export interface MetadataItem {
  id: string;
  apiName: string;
  type: string;
  status: "Created" | "Changed";
  lastModifiedBy: string;
  createdBy: string;
  date: string;
  componentId: string;
}

export type MetadataType =
  | "ApexClass"
  | "ApexTrigger"
  | "ApexPage"
  | "ApexComponent"
  | "Flow"
  | "WorkflowRule"
  | "CustomObject"
  | "CustomField"
  | "CustomMetadata"
  | "Layout"
  | "FlexiPage"
  | "CustomTab"
  | "CustomApplication"
  | "PermissionSet"
  | "PermissionSetGroup"
  | "Profile"
  | "NamedCredential"
  | "ConnectedApp"
  | "ExternalDataSource"
  | "RemoteSiteSetting"
  | "Report"
  | "Dashboard"
  | "EmailTemplate";

export type MetadataCategory = {
  label: string;
  badgeClass: string;
  types: MetadataType[];
};

export const METADATA_CATEGORIES: MetadataCategory[] = [
  {
    label: "Apex / Código",
    badgeClass: "badge-type-apex",
    types: ["ApexClass", "ApexTrigger", "ApexPage", "ApexComponent"],
  },
  {
    label: "Automação",
    badgeClass: "badge-type-flow",
    types: ["Flow", "WorkflowRule"],
  },
  {
    label: "Schema / Dados",
    badgeClass: "badge-type-object",
    types: ["CustomObject", "CustomField", "CustomMetadata"],
  },
  {
    label: "Interface / UX",
    badgeClass: "badge-type-layout",
    types: ["Layout", "FlexiPage", "CustomTab", "CustomApplication"],
  },
  {
    label: "Segurança / Acesso",
    badgeClass: "badge-type-security",
    types: ["PermissionSet", "PermissionSetGroup", "Profile"],
  },
  {
    label: "Integração",
    badgeClass: "badge-type-integration",
    types: ["NamedCredential", "ConnectedApp", "ExternalDataSource", "RemoteSiteSetting"],
  },
  {
    label: "Relatórios / Comun.",
    badgeClass: "badge-type-report",
    types: ["Report", "Dashboard", "EmailTemplate"],
  },
];

export const ALL_METADATA_TYPES: MetadataType[] = METADATA_CATEGORIES.flatMap(
  (c) => c.types,
);

export function getBadgeClass(type: string): string {
  const category = METADATA_CATEGORIES.find((cat) =>
    (cat.types as string[]).includes(type),
  );
  return category?.badgeClass ?? "badge-type-default";
}
```

> Nota: `MetadataItem.type` foi alterado de `MetadataType` para `string` para aceitar tipos vindos da API que podem não estar na lista. `getBadgeClass` lida com esse caso com fallback.

- [ ] **Step 2: Verificar que não há erros de TypeScript**

```bash
cd /home/sapat/PlimPlimPackager/PlimPlimPackager/client && npx tsc --noEmit 2>&1 | head -30
```

Erros esperados: `METADATA_TYPE_OPTIONS` não encontrado nos arquivos que ainda o importam (`Index.tsx`, `FilterPanel.tsx`). Esses serão corrigidos nas tasks seguintes. Erros inesperados de lógica devem ser investigados.

- [ ] **Step 3: Commit**

```bash
cd /home/sapat/PlimPlimPackager/PlimPlimPackager && git add client/src/data/mockMetadata.ts && git commit -m "feat: expandir MetadataType para 23 tipos com categorias e getBadgeClass"
```

---

## Task 2: Adicionar classes CSS para novos badges

**Files:**
- Modify: `client/src/index.css`

- [ ] **Step 1: Adicionar as novas classes após `.badge-type-object` no bloco `@layer components`**

Localizar o trecho (em torno da linha 128-131):
```css
  .badge-type-object {
    background: hsl(var(--globo-purple) / 0.15);
    color: hsl(var(--globo-purple));
  }
}
```

Substituir por:
```css
  .badge-type-object {
    background: hsl(var(--globo-purple) / 0.15);
    color: hsl(var(--globo-purple));
  }
  .badge-type-security {
    background: hsl(var(--globo-pink) / 0.15);
    color: hsl(var(--globo-pink));
  }
  .badge-type-integration {
    background: hsl(var(--globo-amber) / 0.15);
    color: hsl(var(--globo-amber));
  }
  .badge-type-report {
    background: hsl(15 75% 55% / 0.15);
    color: hsl(15 75% 55%);
  }
  .badge-type-default {
    background: hsl(var(--muted));
    color: hsl(var(--muted-foreground));
  }
}
```

> `--globo-pink` já está definido como `330 70% 55%` no `:root`. `badge-type-report` usa laranja-avermelhado inline pois não há token disponível. `badge-type-field` permanece intacta (compatibilidade).

- [ ] **Step 2: Commit**

```bash
cd /home/sapat/PlimPlimPackager/PlimPlimPackager && git add client/src/index.css && git commit -m "style: adicionar classes CSS para badges de segurança, integração e relatórios"
```

---

## Task 3: Escrever testes para `MetadataTypeSelector` (RED)

**Files:**
- Create: `client/src/test/MetadataTypeSelector.test.tsx`

- [ ] **Step 1: Criar o arquivo de testes**

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi, beforeAll } from "vitest";
import MetadataTypeSelector from "@/components/MetadataTypeSelector";
import { METADATA_CATEGORIES, ALL_METADATA_TYPES, MetadataType } from "@/data/mockMetadata";

beforeAll(() => {
  global.ResizeObserver = vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  }));
});

function openPopover() {
  fireEvent.click(screen.getByRole("button", { name: /tipos/i }));
}

describe("MetadataTypeSelector", () => {
  it("exibe contagem de tipos selecionados no trigger", () => {
    render(
      <MetadataTypeSelector
        selectedTypes={["ApexClass", "Flow"] as MetadataType[]}
        onSelectedTypesChange={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: /2 tipos selecionados/i })).toBeInTheDocument();
  });

  it('exibe "Todos os tipos" quando todos estão selecionados', () => {
    render(
      <MetadataTypeSelector
        selectedTypes={ALL_METADATA_TYPES}
        onSelectedTypesChange={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: /todos os tipos/i })).toBeInTheDocument();
  });

  it("exibe "0 tipos selecionados" quando nenhum está selecionado", () => {
    render(
      <MetadataTypeSelector
        selectedTypes={[]}
        onSelectedTypesChange={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: /0 tipos selecionados/i })).toBeInTheDocument();
  });

  it("exibe os labels de todas as categorias ao abrir o popover", () => {
    render(
      <MetadataTypeSelector
        selectedTypes={[]}
        onSelectedTypesChange={vi.fn()}
      />,
    );
    openPopover();
    METADATA_CATEGORIES.forEach((cat) => {
      expect(screen.getByText(cat.label)).toBeInTheDocument();
    });
  });

  it("chama onSelectedTypesChange com tipo adicionado ao marcar checkbox", () => {
    const onChange = vi.fn();
    render(
      <MetadataTypeSelector
        selectedTypes={[]}
        onSelectedTypesChange={onChange}
      />,
    );
    openPopover();
    fireEvent.click(screen.getByRole("checkbox", { name: "ApexClass" }));
    expect(onChange).toHaveBeenCalledWith(["ApexClass"]);
  });

  it("chama onSelectedTypesChange com tipo removido ao desmarcar checkbox", () => {
    const onChange = vi.fn();
    render(
      <MetadataTypeSelector
        selectedTypes={["ApexClass", "Flow"] as MetadataType[]}
        onSelectedTypesChange={onChange}
      />,
    );
    openPopover();
    fireEvent.click(screen.getByRole("checkbox", { name: "ApexClass" }));
    expect(onChange).toHaveBeenCalledWith(["Flow"]);
  });

  it("seleciona todos os tipos de uma categoria ao clicar no checkbox da categoria", () => {
    const onChange = vi.fn();
    const apexCategory = METADATA_CATEGORIES.find((c) => c.label === "Apex / Código")!;
    render(
      <MetadataTypeSelector
        selectedTypes={[]}
        onSelectedTypesChange={onChange}
      />,
    );
    openPopover();
    fireEvent.click(screen.getByRole("checkbox", { name: "Apex / Código" }));
    expect(onChange).toHaveBeenCalledWith(apexCategory.types);
  });

  it("desmarca todos os tipos de uma categoria quando todos já estão selecionados", () => {
    const onChange = vi.fn();
    const apexCategory = METADATA_CATEGORIES.find((c) => c.label === "Apex / Código")!;
    render(
      <MetadataTypeSelector
        selectedTypes={[...apexCategory.types]}
        onSelectedTypesChange={onChange}
      />,
    );
    openPopover();
    fireEvent.click(screen.getByRole("checkbox", { name: "Apex / Código" }));
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it("seleciona todos os tipos ao clicar em 'Selecionar todos'", () => {
    const onChange = vi.fn();
    render(
      <MetadataTypeSelector
        selectedTypes={[]}
        onSelectedTypesChange={onChange}
      />,
    );
    openPopover();
    fireEvent.click(screen.getByText("Selecionar todos"));
    expect(onChange).toHaveBeenCalledWith(ALL_METADATA_TYPES);
  });

  it("limpa todos os tipos ao clicar em 'Limpar tudo'", () => {
    const onChange = vi.fn();
    render(
      <MetadataTypeSelector
        selectedTypes={ALL_METADATA_TYPES}
        onSelectedTypesChange={onChange}
      />,
    );
    openPopover();
    fireEvent.click(screen.getByText("Limpar tudo"));
    expect(onChange).toHaveBeenCalledWith([]);
  });
});
```

- [ ] **Step 2: Rodar os testes e confirmar que FALHAM**

```bash
cd /home/sapat/PlimPlimPackager/PlimPlimPackager/client && npx vitest run src/test/MetadataTypeSelector.test.tsx 2>&1
```

Saída esperada: todos os testes falham com `Cannot find module '@/components/MetadataTypeSelector'`.

- [ ] **Step 3: Commit dos testes em vermelho**

```bash
cd /home/sapat/PlimPlimPackager/PlimPlimPackager && git add client/src/test/MetadataTypeSelector.test.tsx && git commit -m "test(red): testes para MetadataTypeSelector"
```

---

## Task 4: Implementar `MetadataTypeSelector` (GREEN)

**Files:**
- Create: `client/src/components/MetadataTypeSelector.tsx`

- [ ] **Step 1: Criar o componente**

```tsx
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
            onClick={() => onSelectedTypesChange(ALL_METADATA_TYPES)}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Selecionar todos
          </button>
          <button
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
```

- [ ] **Step 2: Rodar os testes e confirmar que PASSAM**

```bash
cd /home/sapat/PlimPlimPackager/PlimPlimPackager/client && npx vitest run src/test/MetadataTypeSelector.test.tsx 2>&1
```

Saída esperada: todos os testes passam (`✓ 9 tests`).

Se algum teste falhar por problema de portal do Radix (conteúdo não encontrado após click no trigger), adicionar ao topo do arquivo de testes:

```ts
import { act } from "@testing-library/react";
// e envolver o openPopover em: act(() => { fireEvent.click(...) })
```

- [ ] **Step 3: Rodar todos os testes para garantir que nada quebrou**

```bash
cd /home/sapat/PlimPlimPackager/PlimPlimPackager/client && npx vitest run 2>&1
```

Saída esperada: todos os testes passam.

- [ ] **Step 4: Commit**

```bash
cd /home/sapat/PlimPlimPackager/PlimPlimPackager && git add client/src/components/MetadataTypeSelector.tsx && git commit -m "feat: implementar MetadataTypeSelector com popover agrupado por categoria"
```

---

## Task 5: Atualizar `FilterPanel.tsx`

**Files:**
- Modify: `client/src/components/FilterPanel.tsx`

- [ ] **Step 1: Atualizar imports**

Substituir:
```ts
import { MetadataType, METADATA_TYPE_OPTIONS } from "@/data/mockMetadata";
```
Por:
```ts
import { MetadataType } from "@/data/mockMetadata";
import MetadataTypeSelector from "@/components/MetadataTypeSelector";
```

- [ ] **Step 2: Remover `typeColorMap` e a função `toggleType`**

Remover o bloco inteiro (linhas 34-60 aproximadamente):
```ts
const typeColorMap: Record<MetadataType, string> = {
  ApexClass: "badge-type-apex",
  CustomField: "badge-type-field",
  Flow: "badge-type-flow",
  Layout: "badge-type-layout",
  CustomObject: "badge-type-object",
};
```
E remover a função `toggleType` do corpo do componente:
```ts
const toggleType = (type: MetadataType) => {
  if (selectedTypes.includes(type)) {
    onSelectedTypesChange(selectedTypes.filter((t) => t !== type));
  } else {
    onSelectedTypesChange([...selectedTypes, type]);
  }
};
```

- [ ] **Step 3: Substituir o bloco de botões de tipos pelo `MetadataTypeSelector`**

Localizar a seção `{/* Metadata Types */}`:
```tsx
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
```

Substituir por:
```tsx
{/* Metadata Types */}
<div className="space-y-1.5 lg:col-span-2">
  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
    Tipos de Metadados
  </label>
  <MetadataTypeSelector
    selectedTypes={selectedTypes}
    onSelectedTypesChange={onSelectedTypesChange}
  />
</div>
```

- [ ] **Step 4: Remover import não mais usado de `cn` se não for usado em outro lugar**

Verificar se `cn` ainda é usado em outro lugar no arquivo. Se não, remover do import.

- [ ] **Step 5: Rodar todos os testes**

```bash
cd /home/sapat/PlimPlimPackager/PlimPlimPackager/client && npx vitest run 2>&1
```

Saída esperada: todos os testes passam.

- [ ] **Step 6: Commit**

```bash
cd /home/sapat/PlimPlimPackager/PlimPlimPackager && git add client/src/components/FilterPanel.tsx && git commit -m "feat: substituir botões de tipo por MetadataTypeSelector no FilterPanel"
```

---

## Task 6: Atualizar `ResultsTable.tsx`

**Files:**
- Modify: `client/src/components/ResultsTable.tsx`

- [ ] **Step 1: Atualizar import de `mockMetadata`**

Substituir:
```ts
import { MetadataItem, MetadataType } from "@/data/mockMetadata";
```
Por:
```ts
import { MetadataItem, getBadgeClass } from "@/data/mockMetadata";
```

- [ ] **Step 2: Remover `typeClassMap`**

Remover o bloco:
```ts
const typeClassMap: Record<MetadataType, string> = {
  ApexClass: "badge-type-apex",
  CustomField: "badge-type-field",
  Flow: "badge-type-flow",
  Layout: "badge-type-layout",
  CustomObject: "badge-type-object",
};
```

- [ ] **Step 3: Substituir o uso de `typeClassMap` pelo `getBadgeClass`**

Localizar (linha ~150):
```tsx
className={`inline-block px-2.5 py-1 rounded-md text-xs font-medium ${typeClassMap[item.type]}`}
```

Substituir por:
```tsx
className={`inline-block px-2.5 py-1 rounded-md text-xs font-medium ${getBadgeClass(item.type)}`}
```

- [ ] **Step 4: Rodar todos os testes**

```bash
cd /home/sapat/PlimPlimPackager/PlimPlimPackager/client && npx vitest run 2>&1
```

Saída esperada: todos os testes passam.

- [ ] **Step 5: Commit**

```bash
cd /home/sapat/PlimPlimPackager/PlimPlimPackager && git add client/src/components/ResultsTable.tsx && git commit -m "refactor: substituir typeClassMap por getBadgeClass no ResultsTable"
```

---

## Task 7: Atualizar `Index.tsx`

**Files:**
- Modify: `client/src/pages/Index.tsx`

- [ ] **Step 1: Atualizar import**

Substituir:
```ts
import {
  MetadataItem,
  MetadataType,
  METADATA_TYPE_OPTIONS,
} from "@/data/mockMetadata";
```
Por:
```ts
import {
  MetadataItem,
  MetadataType,
  ALL_METADATA_TYPES,
} from "@/data/mockMetadata";
```

- [ ] **Step 2: Atualizar inicialização de `selectedTypes`**

Substituir (linha ~28):
```ts
const [selectedTypes, setSelectedTypes] = useState<MetadataType[]>([
  ...METADATA_TYPE_OPTIONS,
]);
```
Por:
```ts
const [selectedTypes, setSelectedTypes] = useState<MetadataType[]>([
  ...ALL_METADATA_TYPES,
]);
```

- [ ] **Step 3: Verificar TypeScript e rodar todos os testes**

```bash
cd /home/sapat/PlimPlimPackager/PlimPlimPackager/client && npx tsc --noEmit 2>&1 && npx vitest run 2>&1
```

Saída esperada: sem erros TypeScript, todos os testes passam.

- [ ] **Step 4: Commit**

```bash
cd /home/sapat/PlimPlimPackager/PlimPlimPackager && git add client/src/pages/Index.tsx && git commit -m "feat: inicializar selectedTypes com todos os 23 tipos de metadata"
```

---

## Task 8: Verificação final

- [ ] **Step 1: Rodar lint**

```bash
cd /home/sapat/PlimPlimPackager/PlimPlimPackager/client && npx eslint src/ 2>&1
```

Saída esperada: sem erros. Warnings podem ser ignorados se existiam antes.

- [ ] **Step 2: Rodar build**

```bash
cd /home/sapat/PlimPlimPackager/PlimPlimPackager/client && npm run build 2>&1
```

Saída esperada: build bem-sucedido sem erros.

- [ ] **Step 3: Rodar suite completa de testes**

```bash
cd /home/sapat/PlimPlimPackager/PlimPlimPackager/client && npx vitest run 2>&1
```

Saída esperada: todos os testes passam.
