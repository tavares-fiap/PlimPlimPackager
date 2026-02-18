import { Download, Package } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FloatingFooterProps {
  selectedCount: number;
  onGenerate: () => void;
}

const FloatingFooter = ({ selectedCount, onGenerate }: FloatingFooterProps) => {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 animate-slide-up z-50">
      <div className="glass-surface rounded-xl px-6 py-3 flex items-center gap-4 shadow-lg shadow-background/50 animate-pulse-glow">
        <div className="flex items-center gap-2 text-sm text-foreground">
          <Package className="w-4 h-4 text-globo-purple" />
          <span>
            <strong>{selectedCount}</strong> {selectedCount === 1 ? "item selecionado" : "itens selecionados"}
          </span>
        </div>
        <Button
          onClick={onGenerate}
          className="gradient-globo text-primary-foreground font-semibold border-0 hover:opacity-90 transition-opacity"
        >
          <Download className="w-4 h-4 mr-2" />
          Gerar package.xml
        </Button>
      </div>
    </div>
  );
};

export default FloatingFooter;
