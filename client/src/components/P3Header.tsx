import { Wifi, WifiOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface P3HeaderProps {
  connected: boolean;
}

const P3Header = ({ connected }: P3HeaderProps) => {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-border glass-surface">
      <div className="flex items-center gap-3">
        <div className="gradient-globo w-8 h-8 rounded-lg flex items-center justify-center">
          <span className="text-primary-foreground font-bold text-sm">P3</span>
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          PlimPlimPackager
        </h1>
      </div>
      <Badge
        variant="outline"
        className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium ${
          connected
            ? "border-globo-green/40 text-globo-green"
            : "border-destructive/40 text-destructive"
        }`}
      >
        {connected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
        {connected ? "Conectado" : "Desconectado"}
      </Badge>
    </header>
  );
};

export default P3Header;
