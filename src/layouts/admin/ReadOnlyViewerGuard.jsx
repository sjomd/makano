import { useCallback } from "react";
import notify from "@/utils/toast";

const MUTATION_LABELS = /ایجاد|افزودن|ثبت|ذخیره|ویرایش|حذف|پاک\s?کردن|تأیید|تایید|رد\s?کردن|لغو|ارسال|پاسخ|تغییر|فعال‌سازی|غیرفعال‌سازی|آپلود|بارگذاری|انتشار|پیش‌نویس|create|add|save|edit|delete|remove|approve|reject|cancel|submit|send|update|publish/i;

export default function ReadOnlyViewerGuard({ enabled, children }) {
  const showDenied = useCallback((event) => {
    if (!enabled) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const form = target.closest("form");
    const control = target.closest("button, [role='button'], input[type='submit'], input[type='button']");
    if (!control && !form) return;

    const label = [
      control?.textContent,
      control?.getAttribute("aria-label"),
      control?.getAttribute("title"),
      control?.getAttribute("data-action"),
      control?.getAttribute("name"),
      control?.getAttribute("value"),
    ].filter(Boolean).join(" ");

    if (form || control?.matches("input[type='submit']") || MUTATION_LABELS.test(label)) {
      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent?.stopImmediatePropagation?.();
      notify.error("شما مجاز به انجام این عملیات نیستید.");
    }
  }, [enabled]);

  return <div onClickCapture={showDenied} onSubmitCapture={showDenied}>{children}</div>;
}
