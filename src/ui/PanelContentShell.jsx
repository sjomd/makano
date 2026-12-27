export default function PanelContentShell({ children }) {
  return (
    <main className="lg:col-span-9 h-full min-h-0 w-full min-w-0 overflow-hidden">
      <div className="relative h-full min-h-0 overflow-hidden rounded-[28px] border border-border bg-card shadow-2xl">
        <div className="pointer-events-none absolute -top-24 -left-24 z-0 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
        <div className="relative z-10 h-full min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 lg:p-7">
          {children}
        </div>
      </div>
    </main>
  );
}
