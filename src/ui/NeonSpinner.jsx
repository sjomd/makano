export default function NeonSpinner({ className = "" }) {
  return (
    <div
      className={`flex min-h-40 w-full items-center justify-center ${className}`}
      role="status"
      aria-label="در حال بارگذاری"
    >
      <span className="relative flex size-10 items-center justify-center">
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
        <span className="size-2 rounded-full bg-primary shadow-[0_0_12px_var(--color-primary)]" />
      </span>
      <span className="sr-only">در حال بارگذاری...</span>
    </div>
  );
}
