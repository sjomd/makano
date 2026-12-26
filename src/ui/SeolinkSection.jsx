import { Link } from "react-router";

const seoLinks = [
  { id: 1, title: "اجاره ویلا در رامسر", params: "city-ilike=ramsar" },
  { id: 2, title: "اقامتگاه در قشم", params: "city-ilike=qeshm" },
  { id: 3, title: "اجاره اقامتگاه در تهران", params: "city-ilike=tehran" },
  { id: 4, title: "اجاره کلبه در ماسال", params: "city-ilike=masal" },
  { id: 5, title: "اقامتگاه استخردار", params: "amenities-in=pool" },
  { id: 6, title: "اقامتگاه اقتصادی", params: "price_per_night-lte=2500000" },
  { id: 7, title: "اقامتگاه در کیش", params: "city-ilike=kish" },
  { id: 8, title: "اقامتگاه در متل قو", params: "city-ilike=motaleghoo" },
  { id: 9, title: "اقامتگاه در کاشان", params: "city-ilike=kashan" },
  { id: 10, title: "اقامتگاه در شمال ایران", params: "city-ilike=rasht" },
  { id: 11, title: "اقامتگاه در اصفهان", params: "city-ilike=isfahan" },
  { id: 12, title: "اقامتگاه لوکس", params: "sortBy=price_per_night-desc" },
  { id: 13, title: "اقامتگاه‌های مناسب خانواده", params: "capacity-gte=4" },
  { id: 14, title: "همه اقامتگاه‌های مکانو", params: "" },
];

function SeoLinksSection() {
  return (
    <section
      className="w-full py-10 bg-base text-right border-t border-border/60"
      dir="rtl"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* عنوان و توضیحات کوتاه سئویی */}
        <div className="mb-6">
          <h3 className="font-PeydaBlack main text-sm sm:text-base mb-2">
            اقامتگاه مناسب سفرت را در مکانو پیدا کن
          </h3>
          <p className="font-SansRegular muted text-[11px] sm:text-xs leading-relaxed max-w-4xl">
            برای پیدا کردن اقامتگاه، مقصد و امکانات موردنظرت را انتخاب کن و گزینه‌های موجود را بر اساس قیمت و ویژگی‌ها مقایسه کن. جزئیات هر اقامتگاه و شرایط رزرو پیش از ثبت درخواست در دسترس توست.
          </p>
        </div>

        {/* لیست کلمات کلیدی (لینک‌های سئو) */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {seoLinks.map((link) => (
            <Link
              key={link.id}
              to={link.params ? `/stays?${link.params}` : "/stays"}
              className="font-SansRegular muted hover:text-primary text-[11px] sm:text-xs transition-colors whitespace-nowrap"
            >
              {link.title}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default SeoLinksSection;
