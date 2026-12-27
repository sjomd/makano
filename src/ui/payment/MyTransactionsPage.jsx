import { useQuery } from "@tanstack/react-query";
import { HiOutlineReceiptTax } from "react-icons/hi";
import { formatToman } from "@/utils/helpers";
import useAuth from "@/hooks/auth/useAuth";
import { getMyTransactions } from "@/services/transactionsApi";
import { TransactionPageSkeleton } from "@/ui/Skeletons";
import { TRANSACTION_STATUS, formatTransactionDate } from "./transactionUtils";

function TransactionStatus({ status }) {
  const meta = TRANSACTION_STATUS[status] || { label: status, className: "bg-base text-muted" };
  return <span className={`inline-flex rounded-lg px-2.5 py-1 text-[10px] font-PeydaBold ${meta.className}`}>{meta.label}</span>;
}

export default function MyTransactionsPage() {
  const { user } = useAuth();
  const { data: transactions = [], isLoading, isError, error } = useQuery({
    queryKey: ["myTransactions", user?.id],
    queryFn: getMyTransactions,
    enabled: Boolean(user?.id),
  });

  if (isLoading) return <TransactionPageSkeleton />;

  const successful = transactions.filter((item) => item.status === "succeeded");
  const totalPaid = successful.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  return (
    <section className="space-y-5" dir="rtl">
      <header>
        <h1 className="text-base font-PeydaBlack text-main">تراکنش‌های من</h1>
        <p className="mt-1 text-xs text-muted">سوابق تلاش‌های پرداخت و رسیدهای موفق شما</p>
      </header>

      {isError ? (
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-400">
          دریافت تراکنش‌ها ناموفق بود: {error?.message}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border bg-base p-4">
              <p className="text-[11px] text-muted">پرداخت‌های موفق</p>
              <p className="mt-2 text-xl font-PeydaBlack text-main">{successful.length.toLocaleString("fa-IR")}</p>
            </div>
            <div className="rounded-2xl border border-border bg-base p-4">
              <p className="text-[11px] text-muted">مجموع پرداخت موفق</p>
              <p className="mt-2 text-xl font-PeydaBlack text-main">{formatToman(totalPaid)} <span className="text-[10px] text-muted">تومان</span></p>
            </div>
          </div>

          {transactions.length ? (
            <div className="space-y-3">
              {transactions.map((transaction) => (
                <article key={transaction.id} className="rounded-2xl border border-border bg-base p-4 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-PeydaBold text-main truncate">{transaction.stay_title}</p>
                      <p className="mt-1 text-[10px] text-muted">کد رزرو: <span className="font-mono" dir="ltr">{transaction.booking_code}</span></p>
                    </div>
                    <TransactionStatus status={transaction.status} />
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3">
                    <div>
                      <p className="text-[10px] text-muted">مبلغ تراکنش</p>
                      <p className="mt-1 text-sm font-PeydaBlack text-main">{formatToman(transaction.amount)} <span className="text-[10px] font-PeydaLight">تومان</span></p>
                    </div>
                    <div className="text-left">
                      <p className="text-[10px] text-muted">زمان ثبت</p>
                      <p className="mt-1 text-[10px] text-main">{formatTransactionDate(transaction.created_at)}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted">
                    <span>درگاه: {transaction.provider === "test_gateway" ? "درگاه آزمایشی" : transaction.provider}</span>
                    {transaction.payment_reference && <span>کد رهگیری: <b className="font-mono text-main" dir="ltr">{transaction.payment_reference}</b></span>}
                    {transaction.failure_reason && <span className="w-full text-rose-400">علت: {transaction.failure_reason}</span>}
                    {transaction.completed_at && <span>زمان نهایی‌شدن: {formatTransactionDate(transaction.completed_at)}</span>}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-base py-12 text-center">
              <HiOutlineReceiptTax className="mx-auto mb-3 text-3xl text-muted" />
              <p className="text-sm font-PeydaBold text-main">هنوز تراکنشی ثبت نشده است.</p>
              <p className="mt-1 text-xs text-muted">پس از شروع فرایند پرداخت، سوابق اینجا نمایش داده می‌شوند.</p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
