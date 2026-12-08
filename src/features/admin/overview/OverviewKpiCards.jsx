import { Link } from "react-router";
import { OVERVIEW_KPIS } from "./overviewData";

export default function OverviewKpiCards() {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {OVERVIEW_KPIS.map(
        ({ title, value, unit, trend, isUp, icon: Icon, to }) => (
          <Link
            key={title}
            to={to}
            className="group bg-card border border-border hover:border-primary/50 rounded-3xl p-5 space-y-4 transition-all shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-primary/15 text-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                <Icon className="text-2xl" />
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-[10px] font-PeydaBold border ${isUp ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : "bg-rose-500/10 text-rose-400 border-rose-500/30"}`}
              >
                {trend}
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-muted font-PeydaMedium block">
                {title}
              </span>
              <div className="flex items-baseline gap-x-1.5">
                <span className="text-xl sm:text-2xl font-PeydaBlack text-main ">
                  {value}
                </span>
                <span className="text-[10px] text-muted">{unit}</span>
              </div>
            </div>
          </Link>
        ),
      )}
    </section>
  );
}
