import { useMemo, useState } from "react";
import { CURRENT_USER, INITIAL_TASKS, TEAM_MEMBERS } from "./tasksData";
import TasksToolbar from "./TasksToolbar";
import TaskItem from "./TaskItem";
import CreateTaskModal from "./CreateTaskModal";

const MEMBERS_MAP = Object.fromEntries(TEAM_MEMBERS.map((m) => [m.id, m]));

export default function AdminTasksPage() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [memberFilter, setMemberFilter] = useState("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const canViewAllTeam =
    CURRENT_USER.role === "owner" || CURRENT_USER.role === "admin";

  const visibleTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      const roleScope =
        canViewAllTeam ||
        t.assigneeId === CURRENT_USER.id ||
        t.creatorId === CURRENT_USER.id;
      const matchMember =
        !canViewAllTeam ||
        memberFilter === "all" ||
        t.assigneeId === memberFilter;
      const matchStatus =
        statusFilter === "all" ||
        (statusFilter === "done" && t.done) ||
        (statusFilter === "pending" && !t.done);
      const matchSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q);

      return roleScope && matchMember && matchStatus && matchSearch;
    });
  }, [tasks, search, statusFilter, memberFilter, canViewAllTeam]);

  const handleToggleDone = (id) =>
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    );

  const handleCreateTask = (payload) => {
    const nextTask = {
      ...payload,
      id: `TSK-${101 + tasks.length}`,
      creatorId: CURRENT_USER.id,
      done: false,
    };
    setTasks((prev) => [nextTask, ...prev]);
  };

  const handleDelete = (id) =>
    setTasks((prev) => prev.filter((t) => t.id !== id));

  return (
    <div className="space-y-4">
      <TasksToolbar
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        memberFilter={memberFilter}
        onMemberFilterChange={setMemberFilter}
        canViewAllTeam={canViewAllTeam}
        onOpenCreate={() => setIsCreateOpen(true)}
      />

      {!visibleTasks.length ? (
        <div className="bg-card border border-border rounded-2xl p-8 text-center shadow-xl">
          <p className="text-xs sm:text-sm font-PeydaBold text-main">
            تسکی با این فیلتر یافت نشد
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              membersMap={MEMBERS_MAP}
              onToggleDone={handleToggleDone}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <CreateTaskModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreate={handleCreateTask}
      />
    </div>
  );
}
