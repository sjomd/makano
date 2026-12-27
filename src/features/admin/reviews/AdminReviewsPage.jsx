import { useMemo, useState } from "react";
import { ListRowsSkeleton } from "@/ui/Skeletons";
import {
  HiOutlineSearch,
  HiOutlineEye,
  HiOutlineEyeOff,
  HiOutlineTrash,
  HiBadgeCheck,
  HiStar,
  HiOutlineChatAlt2,
} from "react-icons/hi";
import toast from "react-hot-toast";
import useAuth from "@/hooks/auth/useAuth";
import useUserProfile from "@/features/authentication/useUserProfile";
import { useAdminStayReviews } from "@/hooks/stays/useAdminStayReviews";
import { useConfirm } from "@/context/ConfirmContext";

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function ReviewCard({ review, onToggleVisibility, onDelete, isMutating, canManage }) {
  return (
    <article className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-PeydaBold text-main truncate">{review.stay_title}</p>
          <p className="mt-1 text-[11px] text-muted">
            {review.user_name} · {formatDate(review.created_at)}
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-border bg-base px-2.5 py-1.5">
          <span className="text-xs font-PeydaBold text-main">{review.rating} از ۵</span>
          <HiStar className="text-amber-400" />
        </div>
      </div>

      <p className="my-4 whitespace-pre-line break-words text-xs leading-7 text-main">
        {review.comment}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          {review.is_verified && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2 py-1 text-[10px] text-emerald-600 dark:text-emerald-400">
              <HiBadgeCheck /> اقامت تأییدشده
            </span>
          )}
          <span className={`rounded-lg px-2 py-1 text-[10px] ${review.is_visible ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/10 text-amber-600 dark:text-amber-400"}`}>
            {review.is_visible ? "منتشرشده" : "مخفی"}
          </span>
        </div>

        {canManage && <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isMutating}
            onClick={() => onToggleVisibility(review)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-[11px] font-PeydaMedium text-main transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
          >
            {review.is_visible ? <HiOutlineEyeOff /> : <HiOutlineEye />}
            {review.is_visible ? "مخفی‌کردن" : "انتشار"}
          </button>
          <button
            type="button"
            disabled={isMutating}
            onClick={() => onDelete(review)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/20 px-3 py-2 text-[11px] font-PeydaMedium text-rose-500 transition-colors hover:bg-rose-500/10 disabled:opacity-50"
          >
            <HiOutlineTrash /> حذف
          </button>
        </div>}
      </div>
    </article>
  );
}

export default function AdminReviewsPage() {
  const confirm = useConfirm();
  const { user } = useAuth();
  const { profile, isLoading: isProfileLoading, isError: isProfileError } = useUserProfile(user?.id);
  const canView = profile?.is_active && ["owner", "admin", "demo"].includes(profile?.role);
  const canManage = profile?.is_active && ["owner", "admin"].includes(profile?.role);
  const { reviews, isLoading, isError, error, setVisibility, deleteReview, isMutating } =
    useAdminStayReviews(Boolean(canView));

  const [search, setSearch] = useState("");
  const [visibilityFilter, setVisibilityFilter] = useState("all");
  const [ratingFilter, setRatingFilter] = useState("all");

  const filteredReviews = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return reviews.filter((review) => {
      if (visibilityFilter === "visible" && !review.is_visible) return false;
      if (visibilityFilter === "hidden" && review.is_visible) return false;
      if (ratingFilter !== "all" && Number(review.rating) !== Number(ratingFilter)) return false;
      if (!query) return true;
      return [
        review.stay_title,
        review.user_name,
        review.comment,
        String(review.id),
        String(review.stay_id),
      ].some((value) => String(value ?? "").toLocaleLowerCase().includes(query));
    });
  }, [reviews, search, visibilityFilter, ratingFilter]);

  async function handleToggleVisibility(review) {
    try {
      await setVisibility({ reviewId: review.id, isVisible: !review.is_visible });
      toast.success(review.is_visible ? "نظر مخفی شد." : "نظر منتشر شد.");
    } catch (mutationError) {
      toast.error(mutationError.message || "تغییر وضعیت نظر انجام نشد.");
    }
  }

  async function handleDelete(review) {
    const confirmed = await confirm({ title: "حذف نظر", message: `نظر «${review.user_name}» برای «${review.stay_title}» برای همیشه حذف شود؟`, confirmText: "بله، حذف شود" });
    if (!confirmed) return;
    try {
      await deleteReview(review.id);
      toast.success("نظر حذف شد.");
    } catch (mutationError) {
      toast.error(mutationError.message || "حذف نظر انجام نشد.");
    }
  }

  if (isProfileLoading || (canView && isLoading)) return <ListRowsSkeleton count={5} />;
  if (isProfileError || isError) {
    return <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-5 text-sm text-rose-400">دریافت نظرات ناموفق بود: {error?.message || "خطا در دریافت اطلاعات کاربر"}</div>;
  }
  if (!canView) {
    return <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted">حساب کاربری شما دسترسی مدیریت نظرات را ندارد.</div>;
  }

  const visibleCount = reviews.filter((review) => review.is_visible).length;
  const hiddenCount = reviews.length - visibleCount;
  const averageRating = reviews.length
    ? (reviews.reduce((sum, review) => sum + Number(review.rating), 0) / reviews.length).toFixed(1)
    : "—";

  return (
    <div className="space-y-5" dir="rtl">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] text-muted">کل نظرات</p>
          <p className="mt-2 text-2xl font-PeydaBold text-main">{reviews.length.toLocaleString("fa-IR")}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] text-muted">نظرات منتشرشده</p>
          <p className="mt-2 text-2xl font-PeydaBold text-emerald-600">{visibleCount.toLocaleString("fa-IR")}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] text-muted">میانگین امتیاز کل</p>
          <p className="mt-2 flex items-center gap-1 text-2xl font-PeydaBold text-main">{averageRating}<HiStar className="text-amber-400 text-lg" /></p>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-3.5 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <HiOutlineSearch className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="جستجوی نام کاربر، اقامتگاه یا متن نظر..."
              className="w-full rounded-xl border border-border bg-base py-3 pr-10 pl-3 text-xs text-main outline-none transition-colors focus:border-primary"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select value={visibilityFilter} onChange={(event) => setVisibilityFilter(event.target.value)} className="rounded-xl border border-border bg-base px-3 py-3 text-xs text-main outline-none focus:border-primary">
              <option value="all">همه وضعیت‌ها</option>
              <option value="visible">منتشرشده</option>
              <option value="hidden">مخفی</option>
            </select>
            <select value={ratingFilter} onChange={(event) => setRatingFilter(event.target.value)} className="rounded-xl border border-border bg-base px-3 py-3 text-xs text-main outline-none focus:border-primary">
              <option value="all">همه امتیازها</option>
              {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} ستاره</option>)}
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
          <span>{filteredReviews.length.toLocaleString("fa-IR")} نظر از {reviews.length.toLocaleString("fa-IR")}</span>
          <span>{hiddenCount.toLocaleString("fa-IR")} نظر مخفی</span>
        </div>
      </div>

      {!filteredReviews.length ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-12 text-center">
          <HiOutlineChatAlt2 className="mx-auto mb-3 text-3xl text-muted" />
          <p className="text-sm font-PeydaBold text-main">نظری با این فیلتر پیدا نشد.</p>
          <p className="mt-1 text-xs text-muted">{reviews.length ? "فیلترها یا عبارت جستجو را تغییر دهید." : "هنوز نظری ثبت نشده است."}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              onToggleVisibility={handleToggleVisibility}
              onDelete={handleDelete}
              isMutating={isMutating}
              canManage={canManage}
            />
          ))}
        </div>
      )}
    </div>
  );
}
