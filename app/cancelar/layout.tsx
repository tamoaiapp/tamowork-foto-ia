export default function CancelarLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="no-sidebar">
      {/* Sem sidebar nesta página: zera a margem reservada à barra no desktop */}
      <style>{`@media (min-width: 900px) and (pointer: fine) { .app-content { margin-left: 0 !important; } }`}</style>
      {children}
    </div>
  );
}
