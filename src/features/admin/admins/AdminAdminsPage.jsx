import { useMemo, useState } from "react";
import { ListRowsSkeleton } from "@/ui/Skeletons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { HiOutlineSearch, HiOutlineShieldCheck } from "react-icons/hi";
import useAuth from "@/hooks/auth/useAuth";
import { getAdminUserDirectory, updateAdminUserRole, updateAdminUserPermissions, setAdminUserActive } from "@/services/adminUsersApi";
import notify from "@/utils/toast";

const ROLE_LABELS = { owner: "مالک", admin: "مدیر", developer: "توسعه‌دهنده", blogger: "نویسنده", support: "پشتیبانی", demo: "دمو", viewer: "ناظر فقط‌خواندنی", customer: "مشتری" };
const ROLE_OPTIONS = ["admin", "developer", "blogger", "support", "demo", "viewer", "customer"];

export default function AdminAdminsPage() {
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();
  const { profile } = useAuth();
  const isOwner = profile?.role === "owner";
  const canManageRoles = isOwner || profile?.can_manage_roles;
  const { data: users = [], isLoading, isError, error } = useQuery({ queryKey: ["adminUserDirectory"], queryFn: getAdminUserDirectory });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["adminUserDirectory"] });

  const roleMutation = useMutation({ mutationFn: updateAdminUserRole, onSuccess: () => { notify.success("نقش عضو تیم بروزرسانی شد."); refresh(); }, onError: (err) => notify.error(err.message || "تغییر نقش انجام نشد.") });
  const permissionsMutation = useMutation({ mutationFn: updateAdminUserPermissions, onSuccess: () => { notify.success("سطح دسترسی مدیر بروزرسانی شد."); refresh(); }, onError: (err) => notify.error(err.message || "تغییر سطح دسترسی انجام نشد.") });
  const activeMutation = useMutation({ mutationFn: setAdminUserActive, onSuccess: () => { notify.success("وضعیت حساب بروزرسانی شد."); refresh(); }, onError: (err) => notify.error(err.message || "تغییر وضعیت انجام نشد.") });

  const admins = useMemo(() => {
    const q = search.trim().toLocaleLowerCase();
    return users.filter((item) => item.role !== "customer" && (!q || [item.email, item.full_name, item.phone].some((value) => String(value ?? "").toLocaleLowerCase().includes(q))));
  }, [users, search]);

  if (isLoading) return <ListRowsSkeleton count={4} />;
  if (isError) return <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5 text-sm text-rose-400">دریافت اعضای تیم ناموفق بود: {error?.message}</div>;

  return (
    <section className="space-y-5" dir="rtl">
      <header><h1 className="text-lg font-PeydaBlack text-main">مدیریت مدیران و اعضای تیم</h1><p className="mt-1 text-xs text-muted">کاربر ابتدا ثبت‌نام می‌کند؛ سپس با جستجوی ایمیل، نقش و سطح دسترسی او تعیین می‌شود.</p></header>
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 text-xs leading-6 text-main">
        <p className="font-PeydaBold">سطوح دسترسی مدیران</p>
        <p className="mt-1 text-muted">مدیریت کاربران: مشاهده فهرست و فعال/غیرفعال کردن حساب مشتریان.</p>
        <p className="text-muted">مدیریت نقش‌ها: تغییر نقش کاربران عادی به نقش‌های غیرمالک و غیرمدیر.</p>
        <p className="mt-1 text-muted">فقط مالک می‌تواند این دو مجوز را به مدیران بدهد یا از آن‌ها بگیرد.</p>
      </div>
      <div className="relative rounded-2xl border border-border bg-card p-3.5"><HiOutlineSearch className="absolute right-7 top-1/2 -translate-y-1/2 text-muted" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="جستجوی ایمیل، نام یا شماره تماس..." className="w-full rounded-xl border border-border bg-base py-3 pr-10 pl-3 text-xs text-main outline-none focus:border-primary" /></div>
      {admins.length ? <div className="overflow-hidden rounded-2xl border border-border bg-card"><div className="overflow-x-auto"><table className="w-full min-w-[1000px] text-right">
        <thead className="bg-base text-[10px] text-muted"><tr><th className="px-4 py-3">عضو تیم</th><th className="px-4 py-3">نقش</th><th className="px-4 py-3">وضعیت</th><th className="px-4 py-3">مدیریت کاربران</th><th className="px-4 py-3">مدیریت نقش‌ها</th><th className="px-4 py-3">عملیات</th></tr></thead>
        <tbody className="divide-y divide-border/70">{admins.map((item) => <tr key={item.id} className="text-xs hover:bg-base/70">
          <td className="px-4 py-3"><p className="font-PeydaBold text-main">{item.full_name}</p><p className="mt-1 font-mono text-[10px] text-muted" dir="ltr">{item.email}</p></td>
          <td className="px-4 py-3">{canManageRoles && item.role !== "owner" && (isOwner || item.role !== "admin") && item.id !== profile?.id ? <select value={item.role} disabled={roleMutation.isPending} onChange={(e) => roleMutation.mutate({ userId: item.id, role: e.target.value })} className="rounded-lg border border-border bg-base px-2 py-2 text-[10px] text-main">{(isOwner ? ROLE_OPTIONS : ROLE_OPTIONS.filter((role) => role !== "admin")).map((role) => <option key={role} value={role}>{ROLE_LABELS[role]}</option>)}</select> : <span className="text-main">{ROLE_LABELS[item.role] || item.role}</span>}</td>
          <td className="px-4 py-3"><span className={`rounded-md px-2 py-1 text-[10px] ${item.is_active ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-500"}`}>{item.is_active ? "فعال" : "غیرفعال"}</span></td>
          <td className="px-4 py-3">{isOwner && item.role === "admin" ? <input type="checkbox" checked={item.can_manage_users} disabled={permissionsMutation.isPending} onChange={(e) => permissionsMutation.mutate({ userId: item.id, canManageUsers: e.target.checked, canManageRoles: item.can_manage_roles })} /> : <span className="text-muted">{item.can_manage_users ? "دارد" : "ندارد"}</span>}</td>
          <td className="px-4 py-3">{isOwner && item.role === "admin" ? <input type="checkbox" checked={item.can_manage_roles} disabled={permissionsMutation.isPending} onChange={(e) => permissionsMutation.mutate({ userId: item.id, canManageUsers: item.can_manage_users, canManageRoles: e.target.checked })} /> : <span className="text-muted">{item.can_manage_roles ? "دارد" : "ندارد"}</span>}</td>
          <td className="px-4 py-3">{isOwner && item.id !== profile?.id ? <button type="button" disabled={activeMutation.isPending} onClick={() => activeMutation.mutate({ userId: item.id, isActive: !item.is_active })} className={`rounded-lg px-2.5 py-2 text-[10px] ${item.is_active ? "bg-rose-500/10 text-rose-500" : "bg-emerald-500/10 text-emerald-600"}`}>{item.is_active ? "غیرفعال‌سازی" : "فعال‌سازی"}</button> : <span className="text-muted">—</span>}</td>
        </tr>)}</tbody>
      </table></div><div className="border-t border-border px-4 py-3 text-[10px] text-muted">{admins.length.toLocaleString("fa-IR")} عضو تیم</div></div> : <div className="rounded-2xl border border-dashed border-border bg-card py-12 text-center"><HiOutlineShieldCheck className="mx-auto mb-3 text-3xl text-muted" /><p className="text-sm font-PeydaBold text-main">عضوی پیدا نشد.</p></div>}
    </section>
  );
}
