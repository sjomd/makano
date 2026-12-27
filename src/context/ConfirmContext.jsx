import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HiOutlineExclamation, HiOutlineX } from "react-icons/hi";

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const resolver = useRef(null);

  const close = useCallback((result) => {
    resolver.current?.(result);
    resolver.current = null;
    setDialog(null);
  }, []);

  const confirm = useCallback((options = {}) => {
    if (resolver.current) resolver.current(false);
    return new Promise((resolve) => {
      resolver.current = resolve;
      setDialog({
        title: options.title || "تأیید عملیات",
        message: options.message || "آیا از انجام این عملیات مطمئن هستید؟",
        confirmText: options.confirmText || "تأیید",
        cancelText: options.cancelText || "انصراف",
        danger: options.danger !== false,
      });
    });
  }, []);

  useEffect(() => {
    if (!dialog) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") close(false);
      if (event.key === "Enter" && event.target?.tagName !== "TEXTAREA") close(true);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [dialog, close]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {dialog && createPortal(
        <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" dir="rtl" role="presentation">
          <button type="button" aria-label="بستن پنجره" className="absolute inset-0 cursor-default" onClick={() => close(false)} />
          <section role="alertdialog" aria-modal="true" aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-description" className="relative z-10 w-full max-w-md rounded-t-3xl border border-border bg-card p-5 shadow-2xl sm:rounded-3xl sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${dialog.danger ? "bg-rose-500/10 text-rose-500" : "bg-primary/10 text-primary"}`}>
                <HiOutlineExclamation className="text-2xl" />
              </div>
              <button type="button" onClick={() => close(false)} aria-label="بستن" className="rounded-xl p-2 text-muted transition hover:bg-base hover:text-main"><HiOutlineX /></button>
            </div>
            <h2 id="confirm-dialog-title" className="text-base font-PeydaBlack text-main">{dialog.title}</h2>
            <p id="confirm-dialog-description" className="mt-2 whitespace-pre-line text-xs leading-7 text-muted">{dialog.message}</p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => close(false)} className="rounded-xl border border-border bg-base px-5 py-3 text-xs font-PeydaMedium text-muted transition hover:text-main">{dialog.cancelText}</button>
              <button type="button" autoFocus onClick={() => close(true)} className={`rounded-xl px-5 py-3 text-xs font-PeydaBold text-white transition ${dialog.danger ? "bg-rose-500 hover:bg-rose-600" : "bg-primary hover:bg-primary-hover"}`}>{dialog.confirmText}</button>
            </div>
          </section>
        </div>,
        document.body
      )}
    </ConfirmContext.Provider>
  );
}

// Context modules intentionally export a provider and its matching hook.
// eslint-disable-next-line react-refresh/only-export-components
export function useConfirm() {
  const context = useContext(ConfirmContext);
  if (!context) throw new Error("useConfirm must be used within ConfirmProvider");
  return context;
}
