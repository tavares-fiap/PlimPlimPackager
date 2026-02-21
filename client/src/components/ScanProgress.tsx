const ScanProgress = () => {
  return (
    <div className="glass-surface rounded-lg px-5 py-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-foreground" aria-live="polite">
            Escaneando org...
          </p>
          <p className="text-xs text-muted-foreground">Organizando resultados</p>
        </div>
      </div>
      <div className="scan-progress-bar mt-3">
        <span className="scan-progress-indeterminate gradient-globo" />
      </div>
    </div>
  );
};

export default ScanProgress;
