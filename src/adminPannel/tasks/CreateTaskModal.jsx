import { useState } from "react";
import AdminModal from "../ui/AdminModal";
import { ROLE_BADGE_MAP, TEAM_MEMBERS } from "./tasksData";

const EMPTY_TASK = {
  title: "",
  assigneeId: TEAM_MEMBERS[0].id,
  priority: "medium",
  due: "امروز ۱۸:۰۰",
};

export default function CreateTaskModal({ isOpen, onClose, onCreate }) {
  const [form, setForm] = useState(EMPTY_TASK);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("عنوان تسک را وارد کنید.");
    onCreate({ ...form, title: form.title.trim() });
    setForm(EMPTY_TASK);
    setError("");
    onClose?.();
  };

  const inputCls =
    "w-full bg-base border border-border focus:border-primary rounded-2xl px-3.5 py-2.5 text-xs text-main outline-none transition-all";

  return (
    <AdminModal
      isOpen={isOpen}
      onClose={onClose}
      title="ثبت تسک جدید برای اعضای تیم"
      subtitle="می‌توانید برای هر عضو با هر رولی (Owner، ادمین، پشتیبانی یا بلاگر) تسک ثبت کنید"
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-PeydaMedium text-muted block">
            عنوان وظیفه
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="مثلاً: بررسی نظرات جدید یا هماهنگی عکاسی..."
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-PeydaMedium text-muted block">
              مسئول انجام
            </label>
            <select
              value={form.assigneeId}
              onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
              className={inputCls}
            >
              {TEAM_MEMBERS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({ROLE_BADGE_MAP[m.role]?.label})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-PeydaMedium text-muted block">
              اولویت
            </label>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className={inputCls}
            >
              <option value="high">فوری</option>
              <option value="medium">متوسط</option>
              <option value="low">عادی</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-PeydaMedium text-muted block">
              زمان سررسید
            </label>
            <input
              type="text"
              value={form.due}
              onChange={(e) => setForm({ ...form, due: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>

        {error && (
          <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3.5 py-2">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-2xl bg-base border border-border text-xs font-PeydaBold text-muted hover:text-main cursor-pointer"
          >
            انصراف
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-2xl bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold shadow-lg shadow-primary/30 cursor-pointer"
          >
            ثبت تسک
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
