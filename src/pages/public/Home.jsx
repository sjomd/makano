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

function Home() {
  const { regularCities = [], isLoading: isLoadingCities } = useRegularCities();

  const { stays: economicStays = [], isLoading: isLoadingEconomic } = useStays({
    "price_per_night-lte": 2500000,
    sortBy: "price_per_night-asc",
  });

  const { stays: tehAndpoolStays = [], isLoading: isLoadingPool } = useStays({
    "city-ilike": "tehran",
    "amenities-in": "pool",
    sortBy: "price_per_night-asc",
  });

  const { northernCities = [], isLoading: isLoadingNorthern } = useNortherncities();
  const { specialStay, isLoading: isLoadingSpecial } = useSpecialOffer();

  return (
    <>
      <Hero />
      <main className="">
        <CategoriesSection />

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
          isLoading={isLoadingEconomic}
          title="اقتصادی و به‌صرفه"
          subtitle="پیشنهادهای ویژه با بیشترین تخفیف برای سفری باکیفیت و هوشمندانه"
          to="/stays?price_per_night-lte=2500000"
          data={economicStays}
          isStays={true}
          cardComponent={StayCard}
          bg="bg-green-800/15 dark:bg-green-800/15"
        />

        <CardSection
          isLoading={isLoadingPool}
          title="آخر هفته تو استخر"
          subtitle="بهترین ویلاهای استخردار نزدیک تهران"
          to="/stays?city-ilike=tehran&amenities-in=pool"
          data={tehAndpoolStays}
          cardComponent={StayCard}
        />

        <CardSection
          isLoading={isLoadingNorthern}
          skeletonType="city"
          title="اجاره اقامتگاه در شهرهای شمالی"
          subtitle="اجاره ویلا و اقامت تو شهرهای شمالی با ما"
          to="/stays"
          data={northernCities}
          cardComponent={CityCard}
        />

        {isLoadingSpecial ? <SpecialOfferSkeleton /> : specialStay ? <SpecialOfferSection {...specialStay} /> : null}

        <BlogSection />
        <TrustSection />
      </main>
      <SeoLinksSection />
    </>
  );
}

export default Home;
