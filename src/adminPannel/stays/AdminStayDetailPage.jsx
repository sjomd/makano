import { useState } from "react";
import { Link, useParams } from "react-router";
import { HiArrowRight, HiCheck } from "react-icons/hi";
import { INITIAL_STAYS } from "./staysData";
import StayMediaManager from "./StayMediaManager";
import StayDetailsForm from "./StayDetailsForm";

export default function AdminStayDetailPage() {
  const { stayId } = useParams();
  const found =
    INITIAL_STAYS.find((item) => item.id === stayId) || INITIAL_STAYS[0];

  const [form, setForm] = useState({
    title: found.title,
    city: found.city,
    category: found.category,
    status: found.status,
    price: found.price,
    weekendPrice: Math.round(found.price * 1.25),
    capacity: found.capacity,
    rooms: found.rooms,
    description: "",
    amenities: ["استخر آب گرم", "باربیکیو"],
  });

  const [coverImage, setCoverImage] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [saved, setSaved] = useState(false);

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleToggleAmenity = (item) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(item)
        ? prev.amenities.filter((a) => a !== item)
        : [...prev.amenities, item],
    }));
    setSaved(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    console.log("Updated Stay Payload:", {
      id: found.id,
      ...form,
      coverImage,
      gallery,
    });
    setSaved(true);
  };

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {/* هدر عملیاتی صفحه */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-PeydaBlack text-main">
            {form.title || "ویرایش اقامتگاه"}
          </h2>
          <span className="text-[11px] text-muted font-mono">
            کد: {found.id} · {form.city}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/admin/stays"
            className="bg-card hover:border-primary/50 border border-border text-xs font-PeydaBold text-main px-4 py-2.5 rounded-2xl flex items-center gap-x-1.5 transition-all"
          >
            <HiArrowRight className="text-sm text-primary" />
            <span>بازگشت</span>
          </Link>
          <button
            type="submit"
            className="bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold px-5 py-2.5 rounded-2xl shadow-lg shadow-primary/30 transition-all flex items-center gap-x-1.5 cursor-pointer"
          >
            <HiCheck className="text-base" />
            <span>{saved ? "ذخیره شد" : "ذخیره تغییرات"}</span>
          </button>
        </div>
      </div>

      {/* بدنه دو ستونه */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5">
          <StayMediaManager
            coverImage={coverImage}
            gallery={gallery}
            onCoverChange={(img) => {
              setCoverImage(img);
              setSaved(false);
            }}
            onAddGallery={(imgs) => {
              setGallery((prev) => [...prev, ...imgs]);
              setSaved(false);
            }}
            onRemoveGallery={(id) => {
              setGallery((prev) => prev.filter((item) => item.id !== id));
              setSaved(false);
            }}
          />
        </div>

        <div className="lg:col-span-7">
          <StayDetailsForm
            form={form}
            onChange={handleFieldChange}
            onToggleAmenity={handleToggleAmenity}
          />
        </div>
      </div>
    </form>
  );
}
