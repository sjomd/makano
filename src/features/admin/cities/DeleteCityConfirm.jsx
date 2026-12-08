export function DeleteCityConfirm({ city, onConfirm, onClose }) {
  if (!city) return null;

  return (
    <div className="space-y-5">
      <div className="bg-card border border-border rounded-2xl p-4 space-y-2">
        <p className="text-xs sm:text-sm text-main font-PeydaBold leading-6">
          آیا مطمئن هستید که می‌خواهید شهر{" "}
          <span className="text-rose-400">«{city.name}»</span> را حذف کنید؟
        </p>
        <p className="text-[11px] text-muted font-PeydaLight">
          این عملیات قابل بازگشت نیست.
        </p>
      </div>

      <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border/60">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2.5 rounded-2xl bg-card border border-border text-xs font-PeydaBold text-muted hover:text-main cursor-pointer"
        >
          خیر، انصراف
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm?.(city);
            onClose?.();
          }}
          className="px-4 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-PeydaBold shadow-lg shadow-rose-500/25 cursor-pointer"
        >
          بله، حذف شود
        </button>
      </div>
    </div>
  );
}
