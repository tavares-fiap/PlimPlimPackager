import { Wifi, WifiOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface P3HeaderProps {
  authenticated: boolean;
  instanceLabel?: string | null;
}

const P3Header = ({ authenticated, instanceLabel }: P3HeaderProps) => {
  const statusLabel =
    authenticated && instanceLabel ? `Conectado · ${instanceLabel}` : authenticated ? "Conectado" : "Desconectado";
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-border glass-surface">
      <div className="flex items-center gap-3">
        {/* Logo Substituindo a div P3 */}
        <div className="flex items-center justify-center">
          <img
            src="GradientLogo-favicon.ico"
            alt="Logo P3"
            className="w-10 h-10 object-contain drop-shadow-glow"
          />
        </div>

        {/* Título com fonte um pouco mais moderna */}
        <h1 className="text-xl font-bold tracking-tighter text-foreground bg-clip-text">
          PlimPlimPackager
        </h1>
      </div>

      <Badge
        variant="outline"
        className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium transition-colors ${
          authenticated
            ? "border-globo-green/40 text-globo-green bg-globo-green/5"
            : "border-destructive/40 text-destructive bg-destructive/5"
        }`}
      >
        {authenticated ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
        {statusLabel}
      </Badge>
    </header>
  );
};

export default P3Header;
