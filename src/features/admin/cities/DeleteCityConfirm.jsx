export function DeleteCityConfirm({
  city,
  onConfirm,
  onClose,
  isPending = false,
}) {
  if (!city) return null;

  async function handleConfirm() {
    await onConfirm?.(city);
    onClose?.();
  }

  return (
    <div className="space-y-5">
      <div className="bg-card border border-border rounded-2xl p-4 space-y-2">
        <p className="text-xs sm:text-sm text-main font-PeydaBold leading-6">
          آیا مطمئن هستید که می‌خواهید شهر{" "}
          <span className="text-rose-400">«{city.name}»</span> را حذف کنید؟
        </p>

        <p className="text-[11px] text-muted">این عملیات قابل بازگشت نیست.</p>
      </div>

      <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border/60">
        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          className="px-4 py-2.5 rounded-2xl bg-card border border-border text-xs text-muted"
        >
          انصراف
        </button>

        <button
          type="button"
          onClick={handleConfirm}
          disabled={isPending}
          className="px-5 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-PeydaBold disabled:opacity-50"
        >
          {isPending ? "در حال حذف..." : "بله، حذف شود"}
        </button>
      </div>
    </div>
  );
}
