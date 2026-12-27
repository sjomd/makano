import { useMemo, useState } from "react";
import { AdminTableSkeleton } from "@/ui/Skeletons";
import { Link } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { HiOutlineSearch, HiOutlineUsers, HiOutlineCreditCard } from "react-icons/hi";
import useAuth from "@/hooks/auth/useAuth";
import { getAdminUserDirectory, setAdminUserActive, updateAdminUserRole } from "@/services/adminUsersApi";
import { formatToman } from "@/utils/helpers";
import notify from "@/utils/toast";
import { useConfirm } from "@/context/ConfirmContext";

const ROLE_LABELS = {
  customer: "مشتری",
  admin: "مدیر",
  developer: "توسعه‌دهنده",
  blogger: "نویسنده",
  support: "پشتیبانی",
  demo: "دمو",
  owner: "مالک",
};
const ROLE_OPTIONS = ["customer", "developer", "blogger", "support", "demo"];

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const confirm = useConfirm();
  const queryClient = useQueryClient();
  const { profile } = useAuth();
  const isOwner = profile?.role === "owner";
  const canManageUsers = isOwner || profile?.can_manage_users;
  const canManageRoles = isOwner || profile?.can_manage_roles;

  const { data: users = [], isLoading, isError, error } = useQuery({
    queryKey: ["adminUserDirectory"],
    queryFn: getAdminUserDirectory,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["adminUserDirectory"] });
  const roleMutation = useMutation({
    mutationFn: updateAdminUserRole,
    onSuccess: () => { notify.success("نقش کاربر بروزرسانی شد."); refresh(); },
    onError: (err) => notify.error(err.message || "تغییر نقش انجام نشد."),
  });
  const activeMutation = useMutation({
    mutationFn: setAdminUserActive,
    onSuccess: (_, variables) => { notify.success(variables.isActive ? "حساب فعال شد." : "حساب غیرفعال شد."); refresh(); },
    onError: (err) => notify.error(err.message || "تغییر وضعیت حساب انجام نشد."),
  });

  const customers = useMemo(() => {
    const q = search.trim().toLocaleLowerCase();
    return users.filter((item) => item.role === "customer" &&
      (!q || [item.email, item.full_name, item.phone].some((value) => String(value ?? "").toLocaleLowerCase().includes(q))));
  }, [users, search]);

  if (isLoading) return <AdminTableSkeleton rows={7} columns={7} />;
  if (isError) return <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5 text-sm text-rose-400">دریافت کاربران ناموفق بود: {error?.message}</div>;

  async function handleRoleChange(item, nextRole, event) {
    const selectElement = event.currentTarget;
    const previousRole = item.role;
    const confirmed = await confirm({
      title: "تغییر سطح دسترسی",
      message: `نقش کاربر «${item.full_name || item.email}» از «${ROLE_LABELS[previousRole] || previousRole}» به «${ROLE_LABELS[nextRole] || nextRole}» تغییر کند؟`,
      confirmText: "بله، تغییر کند",
      danger: true,
    });
    if (!confirmed) {
      selectElement.value = previousRole;
      return;
    }
    roleMutation.mutate({ userId: item.id, role: nextRole });
  }

  async function handleActiveChange(item) {
    const nextActive = !item.is_active;
    const confirmed = await confirm({
      title: nextActive ? "فعال‌سازی حساب" : "غیرفعال‌سازی حساب",
      message: `حساب کاربری «${item.full_name || item.email}» ${nextActive ? "فعال" : "غیرفعال"} شود؟`,
      confirmText: nextActive ? "بله، فعال شود" : "بله، غیرفعال شود",
      danger: !nextActive,
    });
    if (confirmed) activeMutation.mutate({ userId: item.id, isActive: nextActive });
  }

  const totalRevenue = customers.reduce((sum, item) => sum + Number(item.total_paid_amount || 0), 0);

  return (
    <section className="space-y-5" dir="rtl">
      <header>
        <h1 className="text-lg font-PeydaBlack text-main">مدیریت کاربران</h1>
        <p className="mt-1 text-xs text-muted">جستجو با ایمیل، بررسی سوابق و مدیریت وضعیت حساب مشتریان</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl border border-border bg-card p-4"><p className="text-[11px] text-muted">کل کاربران مشتری</p><p className="mt-2 text-xl font-PeydaBlack text-main">{customers.length.toLocaleString("fa-IR")}</p></div>
        <div className="rounded-2xl border border-border bg-card p-4"><p className="text-[11px] text-muted">مجموع پرداخت موفق</p><p className="mt-2 text-lg font-PeydaBlack text-main">{formatToman(totalRevenue)} <span className="text-[10px] text-muted">تومان</span></p></div>
        <div className="rounded-2xl border border-border bg-card p-4"><p className="text-[11px] text-muted">حساب‌های فعال</p><p className="mt-2 text-xl font-PeydaBlack text-emerald-600">{customers.filter((item) => item.is_active).length.toLocaleString("fa-IR")}</p></div>
      </div>

      <div className="relative rounded-2xl border border-border bg-card p-3.5">
        <HiOutlineSearch className="absolute right-7 top-1/2 -translate-y-1/2 text-muted" />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="جستجوی ایمیل، نام یا شماره تماس..." className="w-full rounded-xl border border-border bg-base py-3 pr-10 pl-3 text-xs text-main outline-none focus:border-primary" />
      </div>

      {customers.length ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-right">
              <thead className="bg-base text-[10px] text-muted"><tr>
                <th className="px-4 py-3">کاربر</th><th className="px-4 py-3">نقش</th><th className="px-4 py-3">رزروها</th><th className="px-4 py-3">تراکنش‌ها</th><th className="px-4 py-3">پرداخت موفق</th><th className="px-4 py-3">مجموع پرداختی</th><th className="px-4 py-3">عملیات</th>
              </tr></thead>
              <tbody className="divide-y divide-border/70">
                {customers.map((item) => <tr key={item.id} className="text-xs hover:bg-base/70">
                  <td className="px-4 py-3">
                    <p className="font-PeydaBold text-main">{item.full_name}</p>
                    <p className="mt-1 font-mono text-[10px] text-muted" dir="ltr">{item.email}</p>
                    <p className="mt-1 font-mono text-[10px] text-muted" dir="ltr">{item.phone || "شماره ثبت نشده"}</p>
                    <span className={`mt-1 inline-flex rounded-md px-1.5 py-0.5 text-[9px] ${item.is_active ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-500"}`}>{item.is_active ? "فعال" : "غیرفعال"}</span>
                  </td>
                  <td className="px-4 py-3 text-main">{ROLE_LABELS[item.role] || item.role}</td>
                  <td className="px-4 py-3 text-main">{Number(item.bookings_count).toLocaleString("fa-IR")}</td>
                  <td className="px-4 py-3 text-main">{Number(item.transactions_count).toLocaleString("fa-IR")}</td>
                  <td className="px-4 py-3 text-emerald-600">{Number(item.successful_payments_count).toLocaleString("fa-IR")}</td>
                  <td className="px-4 py-3 whitespace-nowrap font-PeydaBold text-main">{formatToman(item.total_paid_amount)} تومان</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link to={`/admin/transactions?userId=${encodeURIComponent(item.id)}`} className="inline-flex items-center gap-1 rounded-lg border border-primary/30 bg-primary/5 px-2.5 py-2 text-[10px] text-primary"><HiOutlineCreditCard /> تراکنش‌ها</Link>
                      {canManageRoles && <select aria-label={`تغییر نقش ${item.email}`} value={item.role} disabled={roleMutation.isPending} onChange={(e) => handleRoleChange(item, e.target.value, e)} className="rounded-lg border border-border bg-base px-2 py-2 text-[10px] text-main">
                        {(isOwner ? ["customer", "admin", "developer", "blogger", "support", "demo"] : ROLE_OPTIONS).map((role) => <option key={role} value={role}>{ROLE_LABELS[role]}</option>)}
                      </select>}
                      {canManageUsers && <button type="button" disabled={activeMutation.isPending} onClick={() => handleActiveChange(item)} className={`rounded-lg px-2.5 py-2 text-[10px] ${item.is_active ? "bg-rose-500/10 text-rose-500" : "bg-emerald-500/10 text-emerald-600"}`}>{item.is_active ? "غیرفعال‌سازی" : "فعال‌سازی"}</button>}
                    </div>
                  </td>
                </tr>)}
              </tbody>
            </table>
          </div>
          <div className="border-t border-border px-4 py-3 text-[10px] text-muted">{customers.length.toLocaleString("fa-IR")} کاربر</div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card py-12 text-center"><HiOutlineUsers className="mx-auto mb-3 text-3xl text-muted" /><p className="text-sm font-PeydaBold text-main">کاربری با این مشخصات پیدا نشد.</p></div>
      )}
      {!canManageUsers && !canManageRoles && <p className="text-[11px] text-muted">دسترسی شما فقط مشاهده این فهرست است.</p>}
    </section>
  );
}
