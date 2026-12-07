import { useEffect, useMemo, useState } from "react";
import { HiOutlineClock } from "react-icons/hi";

const parseDeadline = (deadline) => {
  if (!deadline) return NaN;
  if (typeof deadline === "number") return deadline;
  const parsed = Date.parse(deadline);
  return Number.isNaN(parsed) ? Number(deadline) : parsed;
};

export default function TripPaymentTimer({ deadline, onExpire }) {
  const targetMs = useMemo(() => parseDeadline(deadline), [deadline]);

  const [remainingMs, setRemainingMs] = useState(() =>
    Number.isFinite(targetMs) ? Math.max(0, targetMs - Date.now()) : 0,
  );

  useEffect(() => {
    if (!Number.isFinite(targetMs)) return;

    const syncTime = () => {
      const diff = Math.max(0, targetMs - Date.now());
      setRemainingMs(diff);
      if (diff === 0) onExpire?.();
    };

    syncTime();
    const intervalId = setInterval(syncTime, 1000);
    return () => clearInterval(intervalId);
  }, [targetMs, onExpire]);

  if (!Number.isFinite(targetMs)) return null;

  if (remainingMs <= 0) {
    return (
      <span className="text-[11px] text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-1 rounded-xl font-PeydaBold">
        مهلت پرداخت به پایان رسید
      </span>
    );
  }

  const totalSeconds = Math.floor(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(
    2,
    "0",
  );
  const seconds = String(totalSeconds % 60).padStart(2, "0");

  const formattedTime =
    hours > 0
      ? `${String(hours).padStart(2, "0")}:${minutes}:${seconds}`
      : `${minutes}:${seconds}`;

  return (
    <div className="flex items-center justify-between sm:justify-start gap-x-2 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-xl text-amber-400">
      <div className="flex items-center gap-x-1 text-[11px] font-PeydaMedium">
        <HiOutlineClock className="text-sm animate-pulse shrink-0" />
        <span>مهلت پرداخت:</span>
      </div>
      <span className="font-mono text-xs font-bold tracking-widest tabular-nums bg-card/80 px-2 py-0.5 rounded-lg border border-amber-500/20">
        {formattedTime}
      </span>
    </div>
  );
}
