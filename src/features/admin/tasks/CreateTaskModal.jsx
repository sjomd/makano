import { useState } from "react";
import { PRIORITY_MAP, TASK_PRIORITIES, TASK_STATUS_MAP, TASK_STATUSES, toDateTimeLocal } from "./tasksData";

const EMPTY_FORM = { title: "", description: "", assignedTo: "", priority: "medium", dueAt: "", status: "todo" };

function CreateTaskModalContent({ isOpen, onClose, onSubmit, members, task, isSaving }) {
  const [form, setForm] = useState(() => task ? {
    title: task.title ?? "",
    description: task.description ?? "",
    assignedTo: task.assigned_to ?? "",
    priority: task.priority ?? "medium",
    dueAt: toDateTimeLocal(task.due_at),
    status: task.status ?? "todo",
  } : { ...EMPTY_FORM, assignedTo: members[0]?.id ?? "" });
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const setField = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const inputClass = "w-full rounded-xl border border-border bg-base px-3 py-2.5 text-sm text-main outline-none focus:border-primary";

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.title.trim()) return setError("عنوان تسک را وارد کنید.");
    if (!form.assignedTo) return setError("مسئول انجام تسک را انتخاب کنید.");
    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim(),
        assignedTo: form.assignedTo,
        priority: form.priority,
        dueAt: form.dueAt ? new Date(form.dueAt).toISOString() : null,
        status: form.status,
      });
      onClose();
    } catch (submitError) {
      setError(submitError.message || "ذخیره تسک ناموفق بود.");
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" dir="rtl">
      <button type="button" aria-label="بستن پنجره" onClick={onClose} className="absolute inset-0 cursor-default" />
      <form onSubmit={handleSubmit} className="relative z-10 max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-t-2xl border border-border bg-card p-5 shadow-2xl sm:rounded-2xl">
        <div>
          <h2 className="text-base font-PeydaBold text-main">{task ? "ویرایش تسک" : "ثبت تسک جدید"}</h2>
          <p className="mt-1 text-xs text-muted">وظیفه را به یکی از اعضای فعال تیم اختصاص دهید.</p>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs text-muted">عنوان تسک</label>
          <input autoFocus maxLength={180} className={inputClass} value={form.title} onChange={(e) => setField("title", e.target.value)} placeholder="عنوان وظیفه..." />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs text-muted">توضیحات</label>
          <textarea rows={3} className={inputClass} value={form.description} onChange={(e) => setField("description", e.target.value)} placeholder="جزئیات و توضیحات تکمیلی..." />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs text-muted">مسئول انجام</label>
            <select className={inputClass} value={form.assignedTo} onChange={(e) => setField("assignedTo", e.target.value)}>
              <option value="">انتخاب عضو تیم</option>
              {members.map((member) => <option key={member.id} value={member.id}>{member.full_name || "بدون نام"} · {member.role}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted">اولویت</label>
            <select className={inputClass} value={form.priority} onChange={(e) => setField("priority", e.target.value)}>
              {TASK_PRIORITIES.map((priority) => <option key={priority} value={priority}>{PRIORITY_MAP[priority].label}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted">سررسید</label>
            <input type="datetime-local" className={inputClass} value={form.dueAt} onChange={(e) => setField("dueAt", e.target.value)} />
          </div>
          {task && <div className="space-y-1.5">
            <label className="text-xs text-muted">وضعیت</label>
            <select className={inputClass} value={form.status} onChange={(e) => setField("status", e.target.value)}>
              {TASK_STATUSES.map((status) => <option key={status} value={status}>{TASK_STATUS_MAP[status].label}</option>)}
            </select>
          </div>}
        </div>
        {error && <p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs text-rose-400">{error}</p>}
        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <button type="button" onClick={onClose} className="rounded-xl border border-border px-4 py-2.5 text-xs text-muted">انصراف</button>
          <button disabled={isSaving} type="submit" className="rounded-xl bg-primary px-5 py-2.5 text-xs font-PeydaBold text-white disabled:opacity-50">{isSaving ? "در حال ذخیره..." : task ? "ذخیره تغییرات" : "ثبت تسک"}</button>
        </div>
      </form>
    </div>
  );
}

export default function CreateTaskModal(props) {
  const key = `${props.isOpen}-${props.task?.id ?? "new"}-${props.members[0]?.id ?? ""}`;
  return <CreateTaskModalContent key={key} {...props} />;
}
