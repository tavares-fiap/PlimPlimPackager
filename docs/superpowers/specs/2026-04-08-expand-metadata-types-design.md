# Design: Expansão dos Tipos de Metadata para Seleção

**Data:** 2026-04-08  
**Branch:** feature/expand-metadata-types  
**Tipo:** Feature

---

## Contexto

Atualmente a interface permite filtrar metadados do Salesforce por apenas 5 tipos hardcoded:
`ApexClass`, `CustomField`, `Flow`, `Layout`, `CustomObject`.

O backend (`metadataScanner.ts`) já aceita `types: string[]` sem restrição, então a limitação é exclusivamente no frontend.

O objetivo é expandir para ~23 tipos comuns do Salesforce, organizados por categoria na interface.

---

## Arquitetura

### Dados e Tipagem (`client/src/data/mockMetadata.ts`)

Substituir o union type `MetadataType` (5 valores) e o array `METADATA_TYPE_OPTIONS` por:

```ts
export type MetadataType =
  | "ApexClass" | "ApexTrigger" | "ApexPage" | "ApexComponent"
  | "Flow" | "WorkflowRule"
  | "CustomObject" | "CustomField" | "CustomMetadata"
  | "Layout" | "FlexiPage" | "CustomTab" | "CustomApplication"
  | "PermissionSet" | "PermissionSetGroup" | "Profile"
  | "NamedCredential" | "ConnectedApp" | "ExternalDataSource" | "RemoteSiteSetting"
  | "Report" | "Dashboard" | "EmailTemplate";

export type MetadataCategory = {
  label: string;
  types: MetadataType[];
};

export const METADATA_CATEGORIES: MetadataCategory[] = [
  { label: "Apex / Código",       types: ["ApexClass", "ApexTrigger", "ApexPage", "ApexComponent"] },
  { label: "Automação",           types: ["Flow", "WorkflowRule"] },
  { label: "Schema / Dados",      types: ["CustomObject", "CustomField", "CustomMetadata"] },
  { label: "Interface / UX",      types: ["Layout", "FlexiPage", "CustomTab", "CustomApplication"] },
  { label: "Segurança / Acesso",  types: ["PermissionSet", "PermissionSetGroup", "Profile"] },
  { label: "Integração",          types: ["NamedCredential", "ConnectedApp", "ExternalDataSource", "RemoteSiteSetting"] },
  { label: "Relatórios / Comun.", types: ["Report", "Dashboard", "EmailTemplate"] },
];
```

`METADATA_TYPE_OPTIONS` é removido. Consumidores passam a usar `METADATA_CATEGORIES`.

---

### Novo Componente: `MetadataTypeSelector`

**Arquivo:** `client/src/components/MetadataTypeSelector.tsx`

Encapsula todo o popover de seleção. Interface pública:

```ts
interface MetadataTypeSelectorProps {
  selectedTypes: MetadataType[];
  onSelectedTypesChange: (types: MetadataType[]) => void;
}
```

**Estrutura interna:**

```
MetadataTypeSelector
├── Botão trigger
│   └── Exibe "N tipos selecionados" ou "Todos os tipos"
└── PopoverContent
    ├── Header: [Selecionar todos] / [Limpar tudo]
    └── Por categoria:
        ├── Header: label + checkbox indeterminado + [Selecionar todos / Limpar]
        └── Grid de checkboxes dos tipos da categoria
```

**Comportamentos:**
- Seleção imediata (controlled via props, sem botão "confirmar")
- Checkbox de categoria: marcado (todos), indeterminado (parcial), desmarcado (nenhum)
- "Selecionar todos" global e por categoria
- Trigger mostra contagem; se todos selecionados: "Todos os tipos"

---

### `FilterPanel.tsx`

Remove o bloco de botões de tipo atual. Insere `<MetadataTypeSelector />` no lugar.
Interface `FilterPanelProps` permanece idêntica (`selectedTypes`, `onSelectedTypesChange`).
Remove `typeColorMap` (movido para `MetadataTypeSelector` ou utilitário compartilhado).

---

### Sistema de Cores

**7 classes CSS** por categoria (em `client/src/index.css`):

| Categoria          | Classe CSS               | Status   |
|--------------------|--------------------------|----------|
| Apex / Código      | `badge-type-apex`        | existente |
| Automação          | `badge-type-flow`        | existente |
| Schema / Dados     | `badge-type-object`      | existente |
| Interface / UX     | `badge-type-layout`      | existente |
| Segurança / Acesso | `badge-type-security`    | nova      |
| Integração         | `badge-type-integration` | nova      |
| Relatórios / Comun.| `badge-type-report`      | nova      |

`badge-type-field` (CustomField) é absorvida por `badge-type-object` (mesma categoria Schema/Dados). A classe antiga pode ser mantida como alias ou removida.

---

### `ResultsTable.tsx`

Substituir `typeClassMap: Record<MetadataType, string>` por função utilitária:

```ts
function getBadgeClass(type: string): string {
  // itera METADATA_CATEGORIES para encontrar qual categoria contém o tipo
  // retorna a classe CSS da categoria correspondente
  // fallback: "badge-type-default" para tipos não mapeados
}
```

Benefício: tipos vindos da API que não estão no union type não causam falha silenciosa.

---

## Testes

### Frontend (`client/src/test/`)

- Atualizar imports de `METADATA_TYPE_OPTIONS` → `METADATA_CATEGORIES`
- Novos testes para `MetadataTypeSelector`:
  - Renderiza todas as 7 categorias
  - "Selecionar todos" de categoria marca todos os seus tipos
  - Checkbox indeterminado quando categoria está parcialmente selecionada
  - Contagem no trigger reflete seleção atual

### Backend

Sem mudanças — `metadataScanner.ts` já aceita `types: string[]` arbitrário.

---

## O que NÃO muda

- Interface pública de `FilterPanel` (`selectedTypes`, `onSelectedTypesChange`)
- Backend e API
- Fluxo de scan e geração de package.xml
- Estrutura de `MetadataItem`

---

## Tipos incluídos (23 total)

| API Name              | Categoria           |
|-----------------------|---------------------|
| ApexClass             | Apex / Código       |
| ApexTrigger           | Apex / Código       |
| ApexPage              | Apex / Código       |
| ApexComponent         | Apex / Código       |
| Flow                  | Automação           |
| WorkflowRule          | Automação           |
| CustomObject          | Schema / Dados      |
| CustomField           | Schema / Dados      |
| CustomMetadata        | Schema / Dados      |
| Layout                | Interface / UX      |
| FlexiPage             | Interface / UX      |
| CustomTab             | Interface / UX      |
| CustomApplication     | Interface / UX      |
| PermissionSet         | Segurança / Acesso  |
| PermissionSetGroup    | Segurança / Acesso  |
| Profile               | Segurança / Acesso  |
| NamedCredential       | Integração          |
| ConnectedApp          | Integração          |
| ExternalDataSource    | Integração          |
| RemoteSiteSetting     | Integração          |
| Report                | Relatórios / Comun. |
| Dashboard             | Relatórios / Comun. |
| EmailTemplate         | Relatórios / Comun. |
