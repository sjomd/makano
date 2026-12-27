import { useMemo, useState } from "react";
import { SupportPageSkeleton, Skeleton } from "@/ui/Skeletons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  HiOutlineSearch,
  HiOutlineSupport,
  HiOutlineRefresh,
  HiOutlinePaperAirplane,
} from "react-icons/hi";
import toast from "react-hot-toast";
import useAuth from "@/hooks/auth/useAuth";
import {
  addSupportTicketMessage,
  sendSupportTicketReplyNotification,
  getAdminSupportTickets,
  getSupportTicketDetail,
  updateSupportTicket,
} from "@/services/supportTicketsApi";
import {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  formatTicketDate,
} from "@/ui/support/SupportTicketStatus";

const STATUS_FILTERS = [
  ["all", "همه"],
  ["new", "جدید"],
  ["in_progress", "در حال بررسی"],
  ["waiting_for_support", "منتظر پشتیبانی"],
  ["waiting_for_customer", "منتظر مشتری"],
  ["resolved", "پاسخ داده‌شده"],
  ["closed", "بسته"],
];

function StatusBadge({ status }) {
  const item = TICKET_STATUSES[status] || {
    label: status,
    className: "bg-base text-muted",
  };

  return (
    <span
      className={`inline-flex rounded-lg px-2 py-1 text-[10px] font-PeydaBold ${item.className}`}
    >
      {item.label}
    </span>
  );
}

export default function AdminTicketsPage() {
  const { profile } = useAuth();
  const queryClient = useQueryClient();

  const canAccess =
    profile?.is_active && ["owner", "admin", "support", "demo"].includes(profile?.role);
  const canManage = canAccess && profile?.role !== "demo";

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [showConversation, setShowConversation] = useState(false);
  const [reply, setReply] = useState("");

  const {
    data: tickets = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["adminSupportTickets"],
    queryFn: getAdminSupportTickets,
    enabled: Boolean(canAccess),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase();

    return tickets.filter((ticket) => {
      if (statusFilter !== "all" && ticket.status !== statusFilter) {
        return false;
      }

      if (!q) return true;

      return [
        ticket.ticket_number,
        ticket.full_name,
        ticket.email,
        ticket.subject,
        ticket.last_message,
      ].some((value) =>
        String(value ?? "")
          .toLocaleLowerCase()
          .includes(q),
      );
    });
  }, [tickets, search, statusFilter]);

  // انتخاب تیکت بدون setState داخل useEffect
  const activeSelectedId = filtered.some((ticket) => ticket.id === selectedId)
    ? selectedId
    : (filtered[0]?.id ?? null);

  const {
    data: detail,
    isLoading: isDetailLoading,
    isError: isDetailError,
    error: detailError,
  } = useQuery({
    queryKey: ["supportTicketDetail", activeSelectedId],
    queryFn: () => getSupportTicketDetail(activeSelectedId),
    enabled: Boolean(canAccess && activeSelectedId),
  });

  const replyMutation = useMutation({
    mutationFn: async (payload) => {
      const result = await addSupportTicketMessage(payload);

      try {
        const notification = await sendSupportTicketReplyNotification({
          ticketId: payload.ticketId,
          messageId: result?.message_id,
        });

        return {
          ...result,
          emailSent: notification?.sent === true,
        };
      } catch (notificationError) {
        return {
          ...result,
          emailSent: false,
          emailError: notificationError?.message,
        };
      }
    },

    onSuccess: async (result) => {
      setReply("");

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["adminSupportTickets"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["supportTicketDetail", activeSelectedId],
        }),
      ]);

      if (result?.emailSent) {
        toast.success("پاسخ ثبت شد و ایمیل اطلاع‌رسانی ارسال شد.");
      } else {
        toast.error(
          "پاسخ ثبت شد، اما ایمیل ارسال نشد. برای ارسال به مشتری باید دامنه Resend تأیید شود.",
        );
      }
    },

    onError: (mutationError) => {
      toast.error(mutationError.message || "ثبت پاسخ انجام نشد.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateSupportTicket,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["adminSupportTickets"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["supportTicketDetail", activeSelectedId],
        }),
      ]);

      toast.success("درخواست به‌روزرسانی شد.");
    },

    onError: (mutationError) => {
      toast.error(mutationError.message || "به‌روزرسانی انجام نشد.");
    },
  });

  if (!canAccess) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted">
        حساب کاربری شما دسترسی مدیریت درخواست‌های پشتیبانی را ندارد.
      </div>
    );
  }

  if (isLoading) return <SupportPageSkeleton />;

  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-5 text-sm text-rose-400">
        دریافت درخواست‌ها ناموفق بود: {error?.message}
      </div>
    );
  }

  const ticket = detail?.ticket;
  const messages = detail?.messages ?? [];

  const pendingCount = tickets.filter((item) =>
    ["new", "waiting_for_support", "in_progress"].includes(item.status),
  ).length;

  function sendReply(event) {
    event.preventDefault();

    if (!reply.trim() || !activeSelectedId) return;

    replyMutation.mutate({
      ticketId: activeSelectedId,
      message: reply.trim(),
    });
  }

  function changeTicket(field, value) {
    if (!ticket) return;

    updateMutation.mutate({
      ticketId: ticket.id,
      status: field === "status" ? value : ticket.status,
      priority: field === "priority" ? value : ticket.priority,
    });
  }

  return (
    <section
      className="flex h-full min-h-0 min-w-0 flex-col gap-5 overflow-hidden"
      dir="rtl"
    >
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-PeydaBlack text-main">صندوق پشتیبانی</h1>

          <p className="mt-1 text-xs text-muted">
            مدیریت درخواست‌های مشتریان، پاسخ‌ها و پیگیری گفتگوها
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs text-main hover:border-primary"
        >
          <HiOutlineRefresh />
          به‌روزرسانی
        </button>
      </header>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] text-muted">کل درخواست‌ها</p>

          <p className="mt-2 text-2xl font-PeydaBlack text-main">
            {tickets.length.toLocaleString("fa-IR")}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] text-muted">نیازمند پیگیری</p>

          <p className="mt-2 text-2xl font-PeydaBlack text-amber-500">
            {pendingCount.toLocaleString("fa-IR")}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] text-muted">پاسخ داده‌شده</p>

          <p className="mt-2 text-2xl font-PeydaBlack text-emerald-600">
            {tickets
              .filter((item) => item.status === "resolved")
              .length.toLocaleString("fa-IR")}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] text-muted">بسته‌شده</p>

          <p className="mt-2 text-2xl font-PeydaBlack text-main">
            {tickets
              .filter((item) => item.status === "closed")
              .length.toLocaleString("fa-IR")}
          </p>
        </div>
      </div>

      {/* Main content */}
      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 gap-4 overflow-hidden xl:grid-cols-[minmax(320px,0.85fr)_minmax(0,1.6fr)]">
        {/* Ticket list */}
        <aside
          className={`${
            showConversation ? "hidden" : "flex"
          } xl:flex min-h-0 min-w-0 flex-col gap-3 overflow-hidden rounded-2xl border border-border bg-card p-3`}
        >
          {/* Search */}
          <div className="relative">
            <HiOutlineSearch className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="جست‌وجوی نام، ایمیل، کد یا موضوع..."
              className="w-full rounded-xl border border-border bg-base py-3 pr-10 pl-3 text-xs text-main outline-none focus:border-primary"
            />
          </div>

          {/* Filters */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {STATUS_FILTERS.map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setStatusFilter(value)}
                className={`shrink-0 rounded-lg border px-2.5 py-2 text-[10px] transition-colors ${
                  statusFilter === value
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted hover:text-main"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Tickets */}
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain pr-1">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setShowConversation(true);
                }}
                className={`w-full rounded-xl border p-3 text-right transition-colors ${
                  activeSelectedId === item.id
                    ? "border-primary bg-primary/5"
                    : "border-border bg-base hover:border-primary/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[10px] font-mono text-primary"
                    dir="ltr"
                  >
                    #{item.ticket_number}
                  </span>

                  <StatusBadge status={item.status} />
                </div>

                <p className="mt-2 truncate text-xs font-PeydaBold text-main">
                  {item.subject}
                </p>

                <p className="mt-1 truncate text-[10px] text-muted">
                  {item.full_name} · {item.email}
                </p>

                <p className="mt-2 line-clamp-2 text-[10px] leading-5 text-muted">
                  {item.last_message}
                </p>

                <div className="mt-2 flex justify-between text-[9px] text-muted">
                  <span>{item.message_count} پیام</span>
                  <span>{formatTicketDate(item.updated_at)}</span>
                </div>
              </button>
            ))}

            {!filtered.length && (
              <div className="rounded-xl border border-dashed border-border p-7 text-center">
                <HiOutlineSupport className="mx-auto mb-2 text-2xl text-muted" />

                <p className="text-xs text-muted">
                  درخواستی با این فیلتر پیدا نشد.
                </p>
              </div>
            )}
          </div>
        </aside>

        {/* Conversation */}
        <div
          className={`${
            showConversation ? "flex" : "hidden"
          } xl:flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card`}
        >
          <button
            type="button"
            onClick={() => setShowConversation(false)}
            className="mx-3 mt-3 inline-flex w-fit rounded-lg border border-border bg-base px-3 py-2 text-xs text-main xl:hidden"
          >
            بازگشت به فهرست تیکت‌ها
          </button>

          {!activeSelectedId ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <HiOutlineSupport className="mb-3 text-4xl text-muted" />

              <p className="text-sm font-PeydaBold text-main">
                یک درخواست را انتخاب کنید
              </p>

              <p className="mt-1 text-xs text-muted">
                گفتگو و جزئیات آن در این قسمت نمایش داده می‌شود.
              </p>
            </div>
          ) : isDetailError ? (
            <div className="flex flex-1 items-center justify-center p-6 text-center text-xs text-rose-500">
              دریافت جزئیات درخواست ناموفق بود: {detailError?.message}
            </div>
          ) : isDetailLoading || !ticket ? (
            <div className="flex flex-1 flex-col gap-4 p-4">
              <Skeleton className="h-10 w-2/3" />
              <Skeleton className="h-24 w-3/4" />
              <Skeleton className="h-20 w-2/3" />
              <Skeleton className="mt-auto h-20 w-full" />
            </div>
          ) : (
            <>
              {/* Ticket header */}
              <div className="border-b border-border p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono text-primary" dir="ltr">
                      TICKET #{ticket.ticket_number}
                    </p>

                    <h2 className="mt-1 break-words text-sm font-PeydaBold text-main">
                      {ticket.subject}
                    </h2>

                    <p className="mt-1 text-[10px] text-muted">
                      {ticket.full_name} · <span dir="ltr">{ticket.email}</span>
                    </p>
                  </div>

                  {/* Status and priority */}
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={ticket.status}
                      disabled={!canManage || updateMutation.isPending}
                      onChange={(event) =>
                        changeTicket("status", event.target.value)
                      }
                      className="rounded-xl border border-border bg-base px-3 py-2 text-[10px] text-main outline-none focus:border-primary"
                    >
                      {Object.entries(TICKET_STATUSES).map(([value, meta]) => (
                        <option key={value} value={value}>
                          {meta.label}
                        </option>
                      ))}
                    </select>

                    <select
                      value={ticket.priority}
                      disabled={updateMutation.isPending}
                      onChange={(event) =>
                        changeTicket("priority", event.target.value)
                      }
                      className="rounded-xl border border-border bg-base px-3 py-2 text-[10px] text-main outline-none focus:border-primary"
                    >
                      {Object.entries(TICKET_PRIORITIES).map(
                        ([value, meta]) => (
                          <option key={value} value={value}>
                            اولویت {meta.label}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-muted">
                  <StatusBadge status={ticket.status} />

                  <span>ثبت: {formatTicketDate(ticket.created_at)}</span>

                  <span>
                    آخرین تغییر: {formatTicketDate(ticket.updated_at)}
                  </span>
                </div>
              </div>

              {/* Messages */}
              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-base/40 p-4 sm:p-5">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.sender_type === "staff"
                        ? "justify-start"
                        : "justify-end"
                    }`}
                  >
                    <article
                      className={`max-w-[88%] rounded-2xl border p-3 sm:p-4 ${
                        message.sender_type === "staff"
                          ? "border-primary/20 bg-primary/5"
                          : "border-border bg-card"
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between gap-4">
                        <span className="text-[10px] font-PeydaBold text-main">
                          {message.sender_type === "staff"
                            ? "پشتیبانی مکانو"
                            : ticket.full_name}
                        </span>

                        <time className="text-[9px] text-muted">
                          {formatTicketDate(message.created_at)}
                        </time>
                      </div>

                      <p className="whitespace-pre-wrap break-words text-xs leading-7 text-main">
                        {message.message}
                      </p>
                    </article>
                  </div>
                ))}

                {!messages.length && (
                  <p className="py-8 text-center text-xs text-muted">
                    هنوز پیامی در این گفتگو ثبت نشده است.
                  </p>
                )}
              </div>

              {/* Demo accounts can inspect conversations but cannot reply. */}
              {canManage ? (
              <form
                onSubmit={sendReply}
                className="border-t border-border bg-card p-3 sm:p-4"
              >
                <textarea
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  maxLength={5000}
                  rows={3}
                  placeholder="پاسخ خود را برای مشتری بنویسید..."
                  className="w-full resize-y rounded-xl border border-border bg-base p-3 text-xs leading-6 text-main outline-none focus:border-primary"
                />

                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="text-[10px] text-muted">
                    با ارسال پاسخ، وضعیت درخواست «منتظر پاسخ مشتری» می‌شود.
                  </span>

                  <button
                    type="submit"
                    disabled={!reply.trim() || replyMutation.isPending}
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-PeydaBold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <HiOutlinePaperAirplane className="rotate-180" />

                    {replyMutation.isPending ? "در حال ارسال..." : "ارسال پاسخ"}
                  </button>
                </div>
              </form>
              ) : (
                <div className="border-t border-border bg-card p-4 text-center text-xs text-muted">
                  حساب دمو فقط امکان مشاهده درخواست‌ها و گفتگوها را دارد.
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
