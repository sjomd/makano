import { useMemo, useState } from "react";
import { ListRowsSkeleton } from "@/ui/Skeletons";
import toast from "react-hot-toast";
import useAuth from "@/hooks/auth/useAuth";
import useUserProfile from "@/features/authentication/useUserProfile";
import { useAdminTasks } from "@/hooks/tasks/useAdminTasks";
import TasksToolbar from "./TasksToolbar";
import TaskItem from "./TaskItem";
import CreateTaskModal from "./CreateTaskModal";
import { useConfirm } from "@/context/ConfirmContext";

export default function AdminTasksPage() {
  const { user } = useAuth();
  const confirm = useConfirm();
  const { profile, isLoading: isProfileLoading, isError: isProfileError, error: profileError } = useUserProfile(user?.id);
  const canManage = profile?.is_active && ["owner", "admin"].includes(profile?.role);
  const isTaskStaff = profile?.is_active && ["owner", "admin", "developer", "blogger", "demo"].includes(profile?.role);
  const { tasks, members, isLoading, isError, error, createTask, updateTask, updateStatus, deleteTask, isMutating } = useAdminTasks(user?.id, Boolean(canManage), Boolean(isTaskStaff));

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [memberFilter, setMemberFilter] = useState("all");
  const [modalTask, setModalTask] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return tasks.filter((task) => {
      if (statusFilter !== "all" && task.status !== statusFilter) return false;
      if (canManage && memberFilter !== "all" && task.assigned_to !== memberFilter) return false;
      if (!query) return true;
      return [task.title, task.description, task.assignee?.full_name, String(task.id)]
        .some((value) => String(value ?? "").toLocaleLowerCase().includes(query));
    });
  }, [tasks, search, statusFilter, memberFilter, canManage]);

  async function handleSubmit(payload) {
    if (modalTask) await updateTask({ id: modalTask.id, ...payload });
    else await createTask(payload);
    toast.success(modalTask ? "تسک ویرایش شد." : "تسک با موفقیت ثبت شد.");
  }

  async function handleStatusChange(id, status) {
    try {
      await updateStatus({ id, status });
      toast.success("وضعیت تسک به‌روزرسانی شد.");
    } catch (error) {
      toast.error(error.message || "تغییر وضعیت انجام نشد.");
    }
  }

  async function handleDelete(task) {
    const confirmed = await confirm({ title: "حذف تسک", message: `تسک «${task.title}» حذف شود؟ این عملیات قابل بازگشت نیست.`, confirmText: "بله، حذف شود" });
    if (!confirmed) return;
    try {
      await deleteTask(task.id);
      toast.success("تسک حذف شد.");
    } catch (error) {
      toast.error(error.message || "حذف تسک انجام نشد.");
    }
  }

  function openCreate() {
    setModalTask(null);
    setIsModalOpen(true);
  }

  function openEdit(task) {
    setModalTask(task);
    setIsModalOpen(true);
  }

  if (isProfileLoading || isLoading) return <ListRowsSkeleton count={5} />;
  if (isProfileError || isError) {
    return <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-5 text-sm text-rose-400">دریافت اطلاعات تسک‌ها ناموفق بود: {profileError?.message || error?.message}</div>;
  }
  if (!isTaskStaff) {
    return <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted">حساب کاربری شما دسترسی لازم برای مشاهده تسک‌ها را ندارد.</div>;
  }

  return (
    <div className="space-y-4" dir="rtl">
      <TasksToolbar
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        memberFilter={memberFilter}
        onMemberFilterChange={setMemberFilter}
        canManage={Boolean(canManage)}
        members={members}
        onOpenCreate={openCreate}
      />

      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
        <span>کل تسک‌ها: <strong className="text-main">{tasks.length}</strong></span>
        <span>·</span>
        <span>در حال انجام: <strong className="text-main">{tasks.filter((task) => task.status === "in_progress").length}</strong></span>
        <span>·</span>
        <span>انجام‌شده: <strong className="text-main">{tasks.filter((task) => task.status === "done").length}</strong></span>
      </div>

      {!visibleTasks.length ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <p className="text-sm font-PeydaBold text-main">تسکی با این فیلتر پیدا نشد.</p>
          <p className="mt-1 text-xs text-muted">{tasks.length ? "فیلتر جستجو یا وضعیت را تغییر دهید." : "هنوز تسکی برای این حساب ثبت نشده است."}</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleTasks.map((task) => <TaskItem key={task.id} task={task} canManage={Boolean(canManage)} onStatusChange={handleStatusChange} onEdit={openEdit} onDelete={handleDelete} isUpdating={isMutating} />)}
        </div>
      )}

      <CreateTaskModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setModalTask(null); }}
        onSubmit={handleSubmit}
        members={members}
        task={modalTask}
        isSaving={isMutating}
      />
    </div>
  );
}
