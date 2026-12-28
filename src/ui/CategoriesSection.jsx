import Section from "./Sections";
import {
  EcoLodgeIcon,
  SwissCabinIcon,
  LuxuryIcon,
  VillaIcon,
  ApartmentIcon,
} from "./CategoryIcons";
import { useNavigate } from "react-router";
import { useCategoryBackgrounds } from "@/hooks/categories/useCategoryBackgrounds";

const categoryData = [
  { id: 1, title: "بومگردی", icon: EcoLodgeIcon, key: "ecotourism", url: "property_type-in=ecotourism", number: "۰۱" },
  { id: 2, title: "سوئیسی", icon: SwissCabinIcon, key: "cottage", url: "property_type-in=cottage", number: "۰۲" },
  { id: 3, title: "سوئیت", icon: LuxuryIcon, key: "suite", url: "property_type-in=suite", number: "۰۳" },
  { id: 4, title: "ویلایی", icon: VillaIcon, key: "villa", url: "property_type-in=villa", number: "۰۴" },
  { id: 5, title: "آپارتمان", icon: ApartmentIcon, key: "apartment", url: "property_type-in=apartment", number: "۰۵" },
];

function CategoriesSection() {
  const navigate = useNavigate();
  const { backgroundMap } = useCategoryBackgrounds();

  return (
    <Section bg="relative z-10 bg-base">
      <Section.Header>
        <Section.Titles title="دسته‌بندی اقامتگاه‌ها" subtitle="برای هر سلیقه‌ای، یک تجربه خاص" />
        <Section.Actions to="/stays" />
      </Section.Header>

      <Section.Content>
        <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-3 sm:gap-4 lg:grid lg:grid-cols-5 lg:overflow-visible lg:pb-0">
          {categoryData.map((item) => {
            const image = backgroundMap[item.key];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(`/stays?${item.url}`)}
                aria-label={`مشاهده اقامتگاه‌های دسته ${item.title}`}
                className="group relative flex h-40 w-32 shrink-0 snap-start flex-col items-start justify-between overflow-hidden rounded-3xl border border-border/70 bg-card p-4 text-right shadow-[0_8px_24px_-20px_rgba(15,23,42,0.28)] transition-all duration-500 ease-out hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-[0_18px_38px_-22px_rgba(15,23,42,0.32)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 sm:h-48 sm:w-40 sm:rounded-[2rem] sm:p-5 lg:h-52 lg:w-auto lg:p-6"
              >
                {image && (
                  <>
                    <img src={image} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <span className="absolute inset-0 bg-linear-to-t from-black/75 via-black/35 to-black/10 transition-opacity duration-500 group-hover:from-black/80" />
                  </>
                )}
                <span className={`absolute -left-8 -top-9 h-28 w-28 rounded-full blur-2xl transition-all duration-700 group-hover:scale-[1.8] ${image ? "bg-white/10 group-hover:bg-white/20" : "bg-primary/5 group-hover:bg-primary/15"}`} />

                <div className="relative z-10 flex w-full items-start justify-between">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-2xl border transition-all duration-500 group-hover:rotate-[-8deg] group-hover:scale-110 sm:h-14 sm:w-14 sm:rounded-[1.25rem] ${image ? "border-white/30 bg-black/20 text-white backdrop-blur-md group-hover:bg-white group-hover:text-primary dark:group-hover:bg-card dark:group-hover:text-primary" : "border-primary/10 bg-primary/[0.07] text-primary group-hover:bg-primary group-hover:text-white"}`}>
                    <item.icon className="h-6 w-6 sm:h-8 sm:w-8" />
                  </span>
                  <span className={`pt-1 font-SansMedium text-[10px] tracking-[0.18em] ${image ? "text-white/75" : "text-muted/70 group-hover:text-primary"}`}>{item.number}</span>
                </div>

                <div className="relative z-10 flex w-full items-end justify-between gap-2">
                  <div>
                    <h3 className={`font-PeydaBlack text-sm transition-colors duration-300 sm:text-lg ${image ? "text-white group-hover:text-white" : "text-main group-hover:text-primary"}`}>{item.title}</h3>
                    <span className={`mt-2 block h-0.5 w-5 rounded-full transition-all duration-500 group-hover:w-10 ${image ? "bg-white/60 group-hover:bg-white" : "bg-primary/30 group-hover:bg-primary"}`} />
                  </div>
                  <span className={`mb-0.5 flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-300 ${image ? "border-white/50 text-white group-hover:border-white group-hover:bg-white group-hover:text-primary dark:group-hover:border-border dark:group-hover:bg-card dark:group-hover:text-primary" : "border-border/80 text-muted group-hover:border-primary group-hover:bg-primary group-hover:text-white"}`}>
                    <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5" aria-hidden="true"><path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </span>
                </div>
                <span className="pointer-events-none absolute bottom-0 left-0 h-1 w-0 bg-primary transition-all duration-500 group-hover:w-full" />
              </button>
            );
          })}
        </div>
      </Section.Content>
    </Section>
  );
}

export default CategoriesSection;
