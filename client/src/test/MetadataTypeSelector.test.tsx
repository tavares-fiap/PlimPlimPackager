import { render, screen, fireEvent, act } from "@testing-library/react";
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
  act(() => {
    fireEvent.click(screen.getByRole("button", { name: /tipos/i }));
  });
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

  it("exibe 0 tipos selecionados quando nenhum está selecionado", () => {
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

  it("seleciona tipos faltantes de uma categoria quando parcialmente selecionada", () => {
    const onChange = vi.fn();
    render(
      <MetadataTypeSelector
        selectedTypes={["ApexClass"] as MetadataType[]}
        onSelectedTypesChange={onChange}
      />,
    );
    openPopover();
    fireEvent.click(screen.getByRole("checkbox", { name: "Apex / Código" }));
    expect(onChange).toHaveBeenCalledWith([
      "ApexClass",
      "ApexTrigger",
      "ApexPage",
      "ApexComponent",
    ]);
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
