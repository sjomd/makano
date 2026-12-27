import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { HiStar, HiOutlineStar, HiBadgeCheck, HiOutlineChatAlt2 } from "react-icons/hi";
import toast from "react-hot-toast";

import useAuth from "@/hooks/auth/useAuth";
import { useStayReviews } from "@/hooks/stays/useStayReviews";

function formatReviewDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function ReviewCard({ review }) {
  const initial = review.user_name?.trim()?.charAt(0) || "م";

  return (
    <article className="bg-base border border-border rounded-2xl p-4 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 shrink-0 rounded-full bg-primary/15 text-primary font-PeydaBold text-sm flex items-center justify-center overflow-hidden">
            {review.avatar_url ? (
              <img
                src={review.avatar_url}
                alt={review.user_name}
                className="w-full h-full object-cover"
              />
            ) : (
              initial
            )}
          </div>

          <div className="min-w-0">
            <span className="text-xs font-PeydaBold text-main block truncate">
              {review.user_name}
            </span>
            <span className="text-[10px] text-muted font-PeydaLight">
              {formatReviewDate(review.created_at)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-card border border-border px-2 py-1 rounded-lg shrink-0">
          <span className="text-xs font-PeydaBold text-main">{review.rating}</span>
          <HiStar className="text-amber-400 text-sm" />
        </div>
      </div>

      <p className="text-xs text-muted leading-7 font-PeydaLight whitespace-pre-line">
        {review.comment}
      </p>

      {review.is_verified && (
        <div className="flex items-center gap-1.5 pt-3 border-t border-border/60 text-emerald-600 dark:text-emerald-400">
          <HiBadgeCheck className="text-base" />
          <span className="text-[10px] font-PeydaMedium">
            اقامت تأییدشده
          </span>
        </div>
      )}
    </article>
  );
}

export default function StayReviews({ stayId }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const {
    reviews,
    isLoading,
    isError,
    createReview,
    isCreating,
    createError,
    resetCreateError,
  } = useStayReviews(stayId);

  const averageRating = reviews.length
    ? (reviews.reduce((sum, review) => sum + Number(review.rating), 0) / reviews.length).toFixed(1)
    : "—";
  const hasReviewed = reviews.some((review) => review.is_own);

  function handleLoginRedirect() {
    navigate("/login", {
      state: {
        from: {
          pathname: location.pathname,
          search: location.search,
          hash: location.hash,
        },
      },
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!user) {
      handleLoginRedirect();
      return;
    }

    createReview(
      { stayId, rating, comment },
      {
        onSuccess: () => {
          setComment("");
          setRating(5);
          toast.success("نظر شما با موفقیت ثبت شد.");
        },
        onError: (error) => {
          toast.error(error.message || "ثبت نظر انجام نشد.");
        },
      },
    );
  }

  return (
    <section className="bg-card border border-border rounded-[28px] p-5 sm:p-6 shadow-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <HiOutlineChatAlt2 className="text-primary text-xl" />
            <h2 className="text-base sm:text-lg font-PeydaBold text-main">
              نظرات مهمانان
            </h2>
          </div>
          <span className="text-[11px] text-muted font-PeydaLight mt-1 block">
            تجربه و دیدگاه مسافران درباره این اقامتگاه
          </span>
        </div>

        <div className="flex items-center gap-x-1.5 bg-base border border-border px-3 py-2 rounded-2xl self-start sm:self-auto">
          <HiStar className="text-amber-400 text-base" />
          <span className="text-sm font-PeydaBold text-main">{averageRating}</span>
          <span className="text-[10px] text-muted font-PeydaLight">
            ({reviews.length.toLocaleString("fa-IR")} نظر)
          </span>
        </div>
      </div>

      <div className="mb-6">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((item) => (
              <div key={item} className="h-36 rounded-2xl bg-base animate-pulse" />
            ))}
          </div>
        ) : isError ? (
          <p className="text-xs text-rose-500 text-center py-6">
            بارگذاری نظرات با مشکل مواجه شد. صفحه را دوباره بارگذاری کنید.
          </p>
        ) : reviews.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 px-4 rounded-2xl bg-base border border-dashed border-border">
            <HiOutlineChatAlt2 className="text-3xl text-muted mx-auto mb-2" />
            <p className="text-xs font-PeydaMedium text-main">
              هنوز نظری برای این اقامتگاه ثبت نشده است.
            </p>
            <p className="text-[10px] text-muted mt-1">
              اولین نفری باشید که تجربه‌اش را با دیگران به اشتراک می‌گذارد.
            </p>
          </div>
        )}
      </div>

      <div className="border-t border-border pt-5">
        <h3 className="text-sm font-PeydaBold text-main mb-1">
          تجربه‌تان را بنویسید
        </h3>
        <p className="text-[11px] text-muted font-PeydaLight mb-4">
          امتیاز و نظر شما به دیگر مسافران برای انتخاب بهتر کمک می‌کند.
        </p>

        {hasReviewed ? (
          <div className="rounded-2xl bg-primary/5 border border-primary/20 p-4 text-xs text-main">
            شما قبلاً برای این اقامتگاه نظر ثبت کرده‌اید. ممنون از اینکه تجربه‌تان را به اشتراک گذاشتید.
          </div>
        ) : !user ? (
          <div className="rounded-2xl bg-base border border-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-muted">
              برای ثبت نظر ابتدا وارد حساب کاربری‌تان شوید.
            </p>
            <button
              type="button"
              onClick={handleLoginRedirect}
              className="shrink-0 bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              ورود و ثبت نظر
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <span className="block text-xs text-muted mb-2">امتیاز شما</span>
              <div className="flex items-center gap-1" dir="ltr">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`امتیاز ${value} از ۵`}
                    className="text-2xl text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                  >
                    {value <= rating ? <HiStar /> : <HiOutlineStar />}
                  </button>
                ))}
                <span className="text-[11px] text-muted mr-2">
                  {rating.toLocaleString("fa-IR")} از ۵
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="stay-review-comment" className="block text-xs text-muted mb-2">
                متن نظر
              </label>
              <textarea
                id="stay-review-comment"
                value={comment}
                onChange={(event) => {
                  setComment(event.target.value);
                  if (createError) resetCreateError();
                }}
                rows={4}
                maxLength={2000}
                placeholder="تجربه‌تان از اقامت در این مکان را بنویسید..."
                className="w-full resize-y bg-base border border-border focus:border-primary rounded-2xl p-3 text-xs text-main placeholder:text-muted/70 outline-none transition-colors"
                required
                minLength={5}
              />
              <div className="flex items-center justify-between mt-1">
                <span className="text-[10px] text-muted">
                  حداقل ۵ و حداکثر ۲۰۰۰ کاراکتر
                </span>
                <span className="text-[10px] text-muted">
                  {comment.length.toLocaleString("fa-IR")}/۲۰۰۰
                </span>
              </div>
            </div>

            {createError && (
              <p className="text-xs text-rose-500">
                {createError.message}
              </p>
            )}

            <button
              type="submit"
              disabled={isCreating || comment.trim().length < 5}
              className="bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-PeydaBold px-6 py-3 rounded-xl transition-colors cursor-pointer"
            >
              {isCreating ? "در حال ثبت نظر..." : "ثبت نظر"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
