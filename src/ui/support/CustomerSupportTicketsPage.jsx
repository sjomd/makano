import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { HiOutlineChatAlt2, HiOutlinePaperAirplane } from "react-icons/hi";
import toast from "react-hot-toast";
import useAuth from "@/hooks/auth/useAuth";
import { SupportPageSkeleton, Skeleton } from "@/ui/Skeletons";
import { addSupportTicketMessage, getMySupportTickets, getSupportTicketDetail } from "@/services/supportTicketsApi";
import { TICKET_STATUSES, formatTicketDate } from "@/ui/support/SupportTicketStatus";

function StatusBadge({ status }) {
  const item = TICKET_STATUSES[status] || { label: status, className: "bg-base text-muted" };
  return <span className={`inline-flex rounded-lg px-2 py-1 text-[10px] font-PeydaBold ${item.className}`}>{item.label}</span>;
}

export default function CustomerSupportTicketsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState(null);
  const [showConversation, setShowConversation] = useState(false);
  const [reply, setReply] = useState("");
  const { data: tickets = [], isLoading, isError, error } = useQuery({
    queryKey: ["mySupportTickets", user?.id],
    queryFn: getMySupportTickets,
    enabled: Boolean(user?.id),
  });
  useEffect(() => {
    if (!selectedId && tickets[0]) setSelectedId(tickets[0].id);
    if (selectedId && !tickets.some((ticket) => ticket.id === selectedId)) setSelectedId(tickets[0]?.id ?? null);
  }, [tickets, selectedId]);
  const { data: detail, isLoading: isDetailLoading, isError: isDetailError, error: detailError } = useQuery({
    queryKey: ["supportTicketDetail", selectedId],
    queryFn: () => getSupportTicketDetail(selectedId),
    enabled: Boolean(selectedId && user?.id),
  });
  const mutation = useMutation({
    mutationFn: addSupportTicketMessage,
    onSuccess: async () => {
      setReply("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["mySupportTickets", user?.id] }),
        queryClient.invalidateQueries({ queryKey: ["supportTicketDetail", selectedId] }),
      ]);
      toast.success("پیام شما برای پشتیبانی ارسال شد.");
    },
    onError: (mutationError) => toast.error(mutationError.message || "ارسال پاسخ انجام نشد."),
  });

  if (isLoading) return <SupportPageSkeleton />;
  if (isError) return <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-5 text-sm text-rose-400">دریافت تیکت‌ها ناموفق بود: {error?.message}</div>;

  const ticket = detail?.ticket;
  const messages = detail?.messages ?? [];
  function sendReply(event) {
    event.preventDefault();
    if (!reply.trim() || !selectedId) return;
    mutation.mutate({ ticketId: selectedId, message: reply.trim() });
  }

  return (
    <section className="flex h-full min-h-0 flex-col gap-5 overflow-hidden" dir="rtl">
      <header>
        <h1 className="text-lg font-PeydaBlack text-main">تیکت‌های پشتیبانی</h1>
        <p className="mt-1 text-xs text-muted">درخواست‌های ثبت‌شده و پاسخ کارشناسان مکانو را از این قسمت پیگیری کنید.</p>
      </header>
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-hidden lg:grid-cols-[minmax(250px,0.8fr)_minmax(0,1.5fr)]">
        <aside className={`${showConversation ? "hidden" : "block"} lg:block min-h-0 space-y-2 overflow-y-auto overscroll-contain rounded-2xl border border-border bg-card p-3`}>
          {tickets.map((item) => (
            <button key={item.id} type="button" onClick={() => { setSelectedId(item.id); setShowConversation(true); }} className={`w-full rounded-xl border p-3 text-right transition-colors ${selectedId === item.id ? "border-primary bg-primary/5" : "border-border bg-base hover:border-primary/40"}`}>
              <div className="flex items-center justify-between gap-2"><span className="font-mono text-[10px] text-primary" dir="ltr">#{item.ticket_number}</span><StatusBadge status={item.status} /></div>
              <p className="mt-2 truncate text-xs font-PeydaBold text-main">{item.subject}</p>
              <p className="mt-1 line-clamp-2 text-[10px] leading-5 text-muted">{item.last_message}</p>
              <p className="mt-2 text-left text-[9px] text-muted">{formatTicketDate(item.updated_at)}</p>
            </button>
          ))}
          {!tickets.length && <div className="py-10 text-center"><HiOutlineChatAlt2 className="mx-auto mb-3 text-3xl text-muted" /><p className="text-xs font-PeydaBold text-main">هنوز درخواستی ثبت نکرده‌اید.</p><p className="mt-1 text-[10px] leading-5 text-muted">از صفحه تماس با ما درخواست جدیدی برای پشتیبانی ارسال کنید.</p></div>}
        </aside>

        <div className={`${showConversation ? "flex" : "hidden"} lg:flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card`}>
          <button type="button" onClick={() => setShowConversation(false)} className="mx-3 mt-3 inline-flex w-fit rounded-lg border border-border bg-base px-3 py-2 text-xs text-main lg:hidden">بازگشت به فهرست تیکت‌ها</button>
          {!selectedId ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center"><HiOutlineChatAlt2 className="mb-3 text-4xl text-muted" /><p className="text-sm font-PeydaBold text-main">گفتگویی برای نمایش وجود ندارد</p></div>
          ) : isDetailError ? (<div className="flex flex-1 items-center justify-center p-6 text-center text-xs text-rose-500">دریافت جزئیات گفتگو ناموفق بود: {detailError?.message}</div>) : isDetailLoading || !ticket ? (
            <div className="flex flex-1 flex-col gap-4 p-4"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-24 w-3/4" /><Skeleton className="h-20 w-2/3" /><Skeleton className="mt-auto h-20 w-full" /></div>
          ) : (
            <>
              <div className="border-b border-border p-4"><p className="text-[10px] font-mono text-primary" dir="ltr">TICKET #{ticket.ticket_number}</p><h2 className="mt-1 text-sm font-PeydaBold text-main">{ticket.subject}</h2><div className="mt-2 flex flex-wrap items-center gap-2"><StatusBadge status={ticket.status} /><span className="text-[10px] text-muted">ثبت: {formatTicketDate(ticket.created_at)}</span></div></div>
              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-base/40 p-4">
                {messages.map((message) => <div key={message.id} className={`flex ${message.sender_type === "staff" ? "justify-start" : "justify-end"}`}><article className={`max-w-[90%] rounded-2xl border p-3 ${message.sender_type === "staff" ? "border-primary/20 bg-primary/5" : "border-border bg-card"}`}><div className="mb-2 flex items-center justify-between gap-4"><span className="text-[10px] font-PeydaBold text-main">{message.sender_type === "staff" ? "پشتیبانی مکانو" : "شما"}</span><time className="text-[9px] text-muted">{formatTicketDate(message.created_at)}</time></div><p className="whitespace-pre-wrap break-words text-xs leading-7 text-main">{message.message}</p></article></div>)}
              </div>
              {["resolved", "closed"].includes(ticket.status) ? (
                <div className="border-t border-border p-4 text-center text-xs text-muted">این درخواست بسته شده است. برای پیگیری موضوع جدید، یک درخواست تازه از صفحه تماس با ما ثبت کنید.</div>
              ) : (
                <form onSubmit={sendReply} className="border-t border-border p-3">
                  <textarea value={reply} onChange={(event) => setReply(event.target.value)} rows={3} maxLength={5000} placeholder="پاسخ خود را بنویسید..." className="w-full resize-y rounded-xl border border-border bg-base p-3 text-xs leading-6 text-main outline-none focus:border-primary" />
                  <div className="mt-2 flex justify-end"><button type="submit" disabled={!reply.trim() || mutation.isPending} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-PeydaBold text-white hover:bg-primary-hover disabled:opacity-50"><HiOutlinePaperAirplane className="rotate-180" />{mutation.isPending ? "در حال ارسال..." : "ارسال پاسخ"}</button></div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
