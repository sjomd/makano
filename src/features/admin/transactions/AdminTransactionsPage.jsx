import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { HiOutlineSearch, HiOutlineCreditCard, HiOutlineCheckCircle, HiOutlineClock } from "react-icons/hi";
import { getAdminTransactions } from "@/services/transactionsApi";
import { formatToman } from "@/utils/helpers";
import { TransactionPageSkeleton } from "@/ui/Skeletons";
import { TRANSACTION_STATUS, formatTransactionDate } from "@/ui/payment/transactionUtils";

const STATUS_OPTIONS = [
  { value: "all", label: "همه وضعیت‌ها" },
  { value: "succeeded", label: "موفق" },
  { value: "pending", label: "در انتظار" },
  { value: "failed", label: "ناموفق" },
  { value: "cancelled", label: "لغوشده" },
];

function Status({ value }) {
  const meta = TRANSACTION_STATUS[value] || { label: value, className: "bg-base text-muted" };
  return <span className={`inline-flex rounded-lg px-2 py-1 text-[10px] font-PeydaBold ${meta.className}`}>{meta.label}</span>;
}

export default function AdminTransactionsPage() {
  const [searchParams] = useSearchParams();
  const customerId = searchParams.get("userId");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const { data: transactions = [], isLoading, isError, error } = useQuery({
    queryKey: ["adminTransactions"],
    queryFn: getAdminTransactions,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase();
    return transactions.filter((item) => {
      if (customerId && item.user_id !== customerId) return false;
      if (status !== "all" && item.status !== status) return false;
      if (!q) return true;
      return [item.booking_code, item.customer_name, item.customer_phone, item.stay_title, item.payment_reference]
        .some((value) => String(value ?? "").toLocaleLowerCase().includes(q));
    });
  }, [transactions, customerId, status, search]);

  if (isLoading) return <TransactionPageSkeleton />;
  if (isError) return <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5 text-sm text-rose-400">دریافت تراکنش‌ها ناموفق بود: {error?.message}</div>;

  const succeeded = transactions.filter((item) => item.status === "succeeded");
  const pending = transactions.filter((item) => item.status === "pending");
  const failed = transactions.filter((item) => ["failed", "cancelled"].includes(item.status));
  const totalPaid = succeeded.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  return (
    <section className="space-y-5" dir="rtl">
      <header>
        <h1 className="text-lg font-PeydaBlack text-main">{customerId ? "تراکنش‌های مشتری" : "مدیریت تراکنش‌ها"}</h1>
        <p className="mt-1 text-xs text-muted">سوابق تلاش‌های پرداخت ثبت‌شده در سامانه</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-border bg-card p-4"><p className="text-[11px] text-muted">کل تراکنش‌ها</p><p className="mt-2 text-xl font-PeydaBlack text-main">{transactions.length.toLocaleString("fa-IR")}</p></div>
        <div className="rounded-2xl border border-border bg-card p-4"><p className="flex items-center gap-1 text-[11px] text-muted"><HiOutlineCheckCircle className="text-emerald-500" /> پرداخت موفق</p><p className="mt-2 text-xl font-PeydaBlack text-emerald-600">{succeeded.length.toLocaleString("fa-IR")}</p></div>
        <div className="rounded-2xl border border-border bg-card p-4"><p className="flex items-center gap-1 text-[11px] text-muted"><HiOutlineClock className="text-amber-500" /> در انتظار</p><p className="mt-2 text-xl font-PeydaBlack text-main">{pending.length.toLocaleString("fa-IR")}</p></div>
        <div className="rounded-2xl border border-border bg-card p-4"><p className="text-[11px] text-muted">مجموع مبالغ موفق</p><p className="mt-2 text-lg font-PeydaBlack text-main">{formatToman(totalPaid)} <span className="text-[10px] text-muted">تومان</span></p></div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-3.5 space-y-3">
        <div className="relative">
          <HiOutlineSearch className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="جستجوی مشتری، تلفن، کد رزرو یا رهگیری..." className="w-full rounded-xl border border-border bg-base py-3 pr-10 pl-3 text-xs text-main outline-none focus:border-primary" />
        </div>
        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((option) => <button key={option.value} type="button" onClick={() => setStatus(option.value)} className={`rounded-xl border px-3 py-2 text-[11px] transition-colors ${status === option.value ? "border-primary bg-primary/10 text-primary" : "border-border bg-base text-muted hover:text-main"}`}>{option.label}</button>)}
          {customerId && <span className="self-center text-[10px] text-muted">فیلتر بر اساس مشتری انتخاب‌شده</span>}
        </div>
      </div>

      {filtered.length ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-right">
              <thead className="bg-base text-[10px] text-muted"><tr><th className="px-4 py-3">مشتری</th><th className="px-4 py-3">اقامتگاه / رزرو</th><th className="px-4 py-3">مبلغ</th><th className="px-4 py-3">وضعیت</th><th className="px-4 py-3">کد رهگیری</th><th className="px-4 py-3">تاریخ</th></tr></thead>
              <tbody className="divide-y divide-border/70">
                {filtered.map((item) => <tr key={item.id} className="text-xs hover:bg-base/70">
                  <td className="px-4 py-3"><p className="font-PeydaBold text-main">{item.customer_name}</p><p className="mt-1 font-mono text-[10px] text-muted" dir="ltr">{item.customer_phone || "—"}</p></td>
                  <td className="px-4 py-3"><p className="font-PeydaBold text-main">{item.stay_title}</p><p className="mt-1 font-mono text-[10px] text-muted" dir="ltr">{item.booking_code}</p></td>
                  <td className="px-4 py-3 whitespace-nowrap font-PeydaBold text-main">{formatToman(item.amount)} تومان</td>
                  <td className="px-4 py-3"><Status value={item.status} /></td>
                  <td className="px-4 py-3 font-mono text-[10px] text-muted" dir="ltr">{item.payment_reference || "—"}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-[10px] text-muted">{formatTransactionDate(item.completed_at || item.created_at)}</td>
                </tr>)}
              </tbody>
            </table>
          </div>
          <div className="border-t border-border px-4 py-3 text-[10px] text-muted">{filtered.length.toLocaleString("fa-IR")} تراکنش از {transactions.length.toLocaleString("fa-IR")}</div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card py-12 text-center"><HiOutlineCreditCard className="mx-auto mb-3 text-3xl text-muted" /><p className="text-sm font-PeydaBold text-main">تراکنشی پیدا نشد.</p><p className="mt-1 text-xs text-muted">فیلترها یا عبارت جستجو را تغییر دهید.</p></div>
      )}
    </section>
  );
}
