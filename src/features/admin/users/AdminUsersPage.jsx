import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { HiOutlineSearch, HiOutlineCreditCard, HiOutlineUsers } from "react-icons/hi";
import { getAdminCustomers } from "@/services/transactionsApi";
import { formatToman } from "@/utils/helpers";
import NeonSpinner from "@/ui/NeonSpinner";

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const { data: customers = [], isLoading, isError, error } = useQuery({
    queryKey: ["adminCustomers"],
    queryFn: getAdminCustomers,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase();
    if (!q) return customers;
    return customers.filter((customer) =>
      [customer.full_name, customer.phone].some((value) => String(value ?? "").toLocaleLowerCase().includes(q))
    );
  }, [customers, search]);

  if (isLoading) return <NeonSpinner />;
  if (isError) return <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5 text-sm text-rose-400">دریافت مشتریان ناموفق بود: {error?.message}</div>;

  const totalRevenue = customers.reduce((sum, customer) => sum + Number(customer.total_paid_amount || 0), 0);

  return (
    <section className="space-y-5" dir="rtl">
      <header><h1 className="text-lg font-PeydaBlack text-main">مشتریان</h1><p className="mt-1 text-xs text-muted">نمای کلی رزروها و پرداخت‌های هر مشتری</p></header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl border border-border bg-card p-4"><p className="text-[11px] text-muted">کل مشتریان</p><p className="mt-2 text-xl font-PeydaBlack text-main">{customers.length.toLocaleString("fa-IR")}</p></div>
        <div className="rounded-2xl border border-border bg-card p-4"><p className="text-[11px] text-muted">مجموع پرداخت موفق</p><p className="mt-2 text-lg font-PeydaBlack text-main">{formatToman(totalRevenue)} <span className="text-[10px] text-muted">تومان</span></p></div>
        <div className="rounded-2xl border border-border bg-card p-4"><p className="text-[11px] text-muted">مشتریان فعال</p><p className="mt-2 text-xl font-PeydaBlack text-emerald-600">{customers.filter((customer) => customer.is_active).length.toLocaleString("fa-IR")}</p></div>
      </div>

      <div className="relative rounded-2xl border border-border bg-card p-3.5">
        <HiOutlineSearch className="absolute right-7 top-1/2 -translate-y-1/2 text-muted" />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="جستجوی نام یا شماره تماس مشتری..." className="w-full rounded-xl border border-border bg-base py-3 pr-10 pl-3 text-xs text-main outline-none focus:border-primary" />
      </div>

      {filtered.length ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-right">
              <thead className="bg-base text-[10px] text-muted"><tr><th className="px-4 py-3">مشتری</th><th className="px-4 py-3">رزروها</th><th className="px-4 py-3">تراکنش‌ها</th><th className="px-4 py-3">پرداخت موفق</th><th className="px-4 py-3">مجموع پرداختی</th><th className="px-4 py-3">سوابق مالی</th></tr></thead>
              <tbody className="divide-y divide-border/70">
                {filtered.map((customer) => <tr key={customer.id} className="text-xs hover:bg-base/70">
                  <td className="px-4 py-3"><p className="font-PeydaBold text-main">{customer.full_name}</p><p className="mt-1 font-mono text-[10px] text-muted" dir="ltr">{customer.phone || "شماره ثبت نشده"}</p><span className={`mt-1 inline-flex rounded-md px-1.5 py-0.5 text-[9px] ${customer.is_active ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-500"}`}>{customer.is_active ? "فعال" : "غیرفعال"}</span></td>
                  <td className="px-4 py-3 text-main">{Number(customer.bookings_count).toLocaleString("fa-IR")}</td>
                  <td className="px-4 py-3 text-main">{Number(customer.transactions_count).toLocaleString("fa-IR")}</td>
                  <td className="px-4 py-3 text-emerald-600">{Number(customer.successful_payments_count).toLocaleString("fa-IR")}</td>
                  <td className="px-4 py-3 whitespace-nowrap font-PeydaBold text-main">{formatToman(customer.total_paid_amount)} تومان</td>
                  <td className="px-4 py-3"><Link to={`/admin/transactions?userId=${encodeURIComponent(customer.id)}`} className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-[10px] text-primary hover:bg-primary/10"><HiOutlineCreditCard /> مشاهده تراکنش‌ها</Link></td>
                </tr>)}
              </tbody>
            </table>
          </div>
          <div className="border-t border-border px-4 py-3 text-[10px] text-muted">{filtered.length.toLocaleString("fa-IR")} مشتری از {customers.length.toLocaleString("fa-IR")}</div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card py-12 text-center"><HiOutlineUsers className="mx-auto mb-3 text-3xl text-muted" /><p className="text-sm font-PeydaBold text-main">مشتری‌ای پیدا نشد.</p></div>
      )}
    </section>
  );
}
