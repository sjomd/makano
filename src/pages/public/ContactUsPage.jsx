import {
  HiOutlinePhone,
  HiOutlineMail,
  HiOutlineLocationMarker,
  HiOutlineClock,
  HiOutlineChatAlt2,
} from "react-icons/hi";
import toast from "react-hot-toast";
import ContactForm from "@/ui/ContactForm";
import ContactMapBox from "@/ui/ContactMapBox";
import { submitSupportTicket } from "@/services/supportTicketsApi";

const CONTACT_INFO = [
  { icon: HiOutlinePhone, title: "تلفن پشتیبانی (۲۴ ساعته)", value: "۰۲۱ - ۹۱۰۰ ۱۲۳۴", ltr: true },
  { icon: HiOutlineMail, title: "پست الکترونیک سازمانی", value: "support@makano.ir", ltr: true },
  { icon: HiOutlineClock, title: "ساعات پاسخگویی", value: "۷ روز هفته، ۲۴ ساعت شبانه‌روز" },
  { icon: HiOutlineLocationMarker, title: "آدرس دفتر مرکزی", value: "تهران، خیابان ولیعصر، پارک علم و فناوری، پلاک ۱۲" },
];

export default function ContactUsPage() {
  async function handleSubmitMessage(data) {
    const ticket = await submitSupportTicket(data);
    toast.success(`درخواست شما با کد ${ticket.ticket_number} ثبت شد.`);
    return ticket;
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-10 space-y-6" dir="rtl">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h1 className="text-xl sm:text-2xl font-PeydaBlack text-main">ارتباط با پشتیبانی مکانو</h1>
        <p className="text-xs text-muted font-PeydaLight leading-6">
          سوالی درباره رزرو اقامتگاه دارید یا نیاز به راهنمایی دارید؟ درخواست خود را ثبت کنید تا تیم پشتیبانی آن را پیگیری کند.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between gap-3.5">
          {CONTACT_INFO.map(({ icon: Icon, title, value, ltr }) => (
            <div key={title} className="bg-base border border-border rounded-3xl p-4 sm:p-5 flex items-center gap-4 hover:border-primary/40 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shrink-0"><Icon className="text-2xl" /></div>
              <div className="space-y-1">
                <span className="text-[11px] text-muted font-PeydaMedium block">{title}</span>
                <p className={`text-xs sm:text-sm font-PeydaBold text-main ${ltr ? "dir-ltr text-right font-mono" : ""}`}>{value}</p>
              </div>
            </div>
          ))}
          <div className="flex-1 bg-gradient-to-br from-primary/15 via-card to-base border border-primary/30 rounded-3xl p-5 flex items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="text-xs font-PeydaBold text-main block">درخواست خود را ثبت کنید</span>
              <span className="text-[11px] text-muted font-PeydaLight block">پاسخ کارشناسان در بخش تیکت‌های پشتیبانی قابل پیگیری است.</span>
            </div>
            <HiOutlineChatAlt2 className="text-3xl text-primary shrink-0" />
          </div>
        </div>
        <div className="lg:col-span-7 flex flex-col">
          <ContactForm onSubmitMessage={handleSubmitMessage} />
        </div>
      </div>
      <ContactMapBox />
    </main>
  );
}
