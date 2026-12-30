import CardSection from "@/ui/CardSection";
import StayCard from "@/ui/SatyCard";
import CityCard from "@/ui/CityCard";
import CategoriesSection from "@/ui/CategoriesSection";
import SpecialOfferSection from "@/ui/SpecialOfferSection";
import Hero from "@/ui/Hero";
import BlogSection from "@/ui/BlogSection";
import TrustSection from "@/ui/TrustSection";
import SeoLinksSection from "@/ui/SeolinkSection";
import { useRegularCities } from "@/hooks/cities/useRegularCities";
import { useNortherncities } from "@/hooks/cities/useNorthernCities";
import { useStays } from "@/hooks/stays/useStays";
import { useSpecialOffer } from "@/hooks/stays/useSpecialOffer";
import { SpecialOfferSkeleton } from "@/ui/Skeletons";

const ECONOMIC_MAX_PRICE = 10_000_000;

function Home() {
  const { regularCities = [], isLoading: isLoadingCities } = useRegularCities();

  const { stays: economicStays = [], isLoading: isLoadingEconomic } = useStays({
    "price_per_night-lte": ECONOMIC_MAX_PRICE,
    sortBy: "price_per_night-asc",
  });

  const { stays: featuredStays = [], isLoading: isLoadingFeatured } = useStays({
    sortBy: "price_per_night-desc",
  });

  const { northernCities = [], isLoading: isLoadingNorthern } = useNortherncities();
  const { specialStay, isLoading: isLoadingSpecial } = useSpecialOffer();

  return (
    <>
      <Hero />
      <main>
        <CategoriesSection />

        <CardSection
          isLoading={isLoadingEconomic}
          title="اقامتگاه‌های اقتصادی"
          subtitle="گزینه‌های مقرون‌به‌صرفه برای سفری باکیفیت"
          to={`/stays?price_per_night-lte=${ECONOMIC_MAX_PRICE}`}
          data={economicStays}
          cardComponent={StayCard}
          bg="bg-card/80 border-y border-border/60"
        />

        <CardSection
          isLoading={isLoadingCities}
          skeletonType="city"
          title="اجاره اقامتگاه در محبوب‌ترین شهرها"
          subtitle="پرطرفدارترین مقاصد مسافرتی برای تعطیلات پیش رو"
          to="/stays"
          data={regularCities}
          cardComponent={CityCard}
        />

        <CardSection
          isLoading={isLoadingFeatured}
          title="انتخاب مکانو"
          subtitle="مجموعه‌ای از اقامتگاه‌های خاص برای تجربه سفری متفاوت"
          to="/stays?sortBy=price_per_night-desc"
          data={featuredStays.slice(0, 6)}
          cardComponent={StayCard}
        />

        <CardSection
          isLoading={isLoadingNorthern}
          skeletonType="city"
          cityCardSize="large"
          title="اجاره اقامتگاه در شهرهای شمالی"
          subtitle="مقصدهای محبوب شمال برای سفر و استراحت"
          to="/stays"
          data={northernCities}
          cardComponent={CityCard}
        />

        {isLoadingSpecial ? (
          <SpecialOfferSkeleton />
        ) : specialStay ? (
          <section aria-label="اقامتگاه پیشنهادی مکانو">
            <div className="max-w-[1570px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">
              <h2 className="font-PeydaBlack text-xl sm:text-2xl text-main">
                اقامتگاه پیشنهادی مکانو
              </h2>
              <p className="text-sm text-muted mt-1">
                یکی از انتخاب‌های مکانو برای تجربه اقامتی متفاوت
              </p>
            </div>
            <SpecialOfferSection {...specialStay} />
          </section>
        ) : null}

        <BlogSection />
        <TrustSection />
      </main>
      <SeoLinksSection />
    </>
  );
}

export default Home;
