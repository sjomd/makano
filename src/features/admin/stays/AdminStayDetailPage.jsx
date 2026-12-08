import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { HiArrowRight, HiCheck } from "react-icons/hi";
import NeonSpinner from "@/ui/NeonSpinner";
import StayMediaManager from "./StayMediaManager";
import StayDetailsForm from "./StayDetailsForm";
import { useAdminStay } from "@/hooks/stays/useAdminStay";
import { useStayFormOptions } from "@/hooks/stays/useStayFormOptions";
import { useUpdateStay } from "@/hooks/stays/useUpdateStay";
import { useSaveStayMedia } from "@/hooks/stays/useSaveStayMedia";
import { useGetSettings } from "@/hooks/settings/useGetSettings";

const EMPTY_FORM = {
  title: "",
  description: "",
  city_id: "",
  property_type_id: "",
  region_type_id: "",
  neighborhood: "",
  price_per_night: "",
  discount: 0,
  capacity: 1,
  extra_capacity: 0,
  rooms_count: 0,
  is_active: true,
  latitude: "",
  longitude: "",
};

function mapStayToForm(stay) {
  return {
    title: stay.title ?? "",
    description: stay.description ?? "",
    city_id: stay.city_id == null ? "" : String(stay.city_id),
    property_type_id: stay.property_type_id == null ? "" : String(stay.property_type_id),
    region_type_id: stay.region_type_id == null ? "" : String(stay.region_type_id),
    neighborhood: stay.neighborhood ?? "",
    price_per_night: String(stay.price_per_night ?? ""),
    discount: String(stay.discount ?? 0),
    capacity: String(stay.capacity ?? 1),
    extra_capacity: String(stay.extra_capacity ?? 0),
    rooms_count: String(stay.rooms_count ?? 0),
    is_active: stay.is_active ?? false,
    latitude: stay.latitude == null ? "" : String(stay.latitude),
    longitude: stay.longitude == null ? "" : String(stay.longitude),
  };
}

export default function AdminStayDetailPage() {
  const { stayId } = useParams();
  const { stay, isLoading, isError, error } = useAdminStay(stayId);
  const { options, isLoading: isLoadingOptions, isError: optionsError } = useStayFormOptions();
  const { settings } = useGetSettings();
  const { updateStay, isPending: isUpdating } = useUpdateStay();
  const { saveMedia, isPending: isSavingMedia } = useSaveStayMedia();

  const [form, setForm] = useState(EMPTY_FORM);
  const [amenityIds, setAmenityIds] = useState([]);
  const [ruleIds, setRuleIds] = useState([]);
  const [coverImage, setCoverImage] = useState(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [gallery, setGallery] = useState([]);
  const [removedGallery, setRemovedGallery] = useState([]);
  const previewUrls = useRef(new Set());

  useEffect(() => {
    if (!stay) return;

    setForm(mapStayToForm(stay));
    setAmenityIds((stay.property_amenity ?? []).map((item) => item.amenity_id));
    setRuleIds((stay.property_rule ?? []).map((item) => item.rule_id));
    setCoverImage(stay.cover_image ? { preview: stay.cover_image, isExisting: true } : null);
    setRemoveCover(false);
    setGallery(
      (stay.stay_images ?? []).map((image) => ({
        id: image.id,
        image_url: image.image_url,
        display_order: image.display_order,
        preview: image.image_url,
        isExisting: true,
      })),
    );
    setRemovedGallery([]);
  }, [stay]);

  useEffect(() => {
    return () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.current.clear();
    };
  }, []);

  function rememberPreview(image) {
    if (image?.preview && image.file) previewUrls.current.add(image.preview);
    return image;
  }

  function handleCoverChange(image) {
    if (coverImage?.file && coverImage.preview) {
      URL.revokeObjectURL(coverImage.preview);
      previewUrls.current.delete(coverImage.preview);
    }
    setCoverImage(image ? rememberPreview(image) : null);
    setRemoveCover(!image);
  }

  function handleAddGallery(images) {
    setGallery((current) => [...current, ...images.map(rememberPreview)]);
  }

  function handleRemoveGallery(image) {
    if (image.isExisting) {
      setRemovedGallery((current) => [...current, image]);
    } else if (image.preview) {
      URL.revokeObjectURL(image.preview);
      previewUrls.current.delete(image.preview);
    }
    setGallery((current) => current.filter((item) => item.id !== image.id));
  }

  function handleChange(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function toggleId(current, setter, id) {
    setter(current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  async function handleSave(event) {
    event.preventDefault();

    if (!form.title.trim()) {
      window.alert("عنوان اقامتگاه الزامی است.");
      return;
    }
    if (!form.property_type_id || !form.region_type_id) {
      window.alert("نوع ملک و موقعیت جغرافیایی را انتخاب کنید.");
      return;
    }
    if (!Number.isFinite(Number(form.price_per_night)) || Number(form.price_per_night) <= 0) {
      window.alert("قیمت پایه باید بیشتر از صفر باشد.");
      return;
    }
    if (!Number.isInteger(Number(form.capacity)) || Number(form.capacity) < 1) {
      window.alert("ظرفیت پایه باید حداقل یک نفر باشد.");
      return;
    }
    if (Number(form.extra_capacity) < 0 || Number(form.rooms_count) < 0) {
      window.alert("ظرفیت اضافه و تعداد اتاق نمی‌توانند منفی باشند.");
      return;
    }
    if (Number(form.discount) < 0 || Number(form.discount) > 100) {
      window.alert("درصد تخفیف باید بین صفر تا صد باشد.");
      return;
    }

    const galleryFiles = gallery.filter((image) => image.file).map((image) => image.file);
    const hasMediaChanges =
      Boolean(coverImage?.file) ||
      removeCover ||
      galleryFiles.length > 0 ||
      removedGallery.length > 0;

    const mediaPayload = {
      stayId: Number(stayId),
      coverFile: coverImage?.file ?? null,
      removeCover,
      currentCoverUrl: stay.cover_image,
      galleryFiles,
      removedGallery: [...removedGallery],
    };

    try {
      await updateStay({
        id: Number(stayId),
        form,
        amenityIds,
        ruleIds,
      });

      if (hasMediaChanges) {
        const updatedStay = await saveMedia(mediaPayload);

        setCoverImage(updatedStay.cover_image ? { preview: updatedStay.cover_image, isExisting: true } : null);
        setGallery((updatedStay.stay_images ?? []).map((image) => ({
          id: image.id,
          image_url: image.image_url,
          display_order: image.display_order,
          preview: image.image_url,
          isExisting: true,
        })));
        setRemovedGallery([]);
        setRemoveCover(false);
      }
    } catch {
      // Mutation hooks display the server error.
    }
  }

  if (isLoading || isLoadingOptions) return <NeonSpinner />;

  if (isError || optionsError || !stay || !options) {
    return (
      <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-5 text-sm text-rose-400">
        بارگذاری اطلاعات اقامتگاه ناموفق بود: {error?.message}
      </div>
    );
  }

  const isSaving = isUpdating || isSavingMedia;

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-PeydaBlack text-main sm:text-base">
            {form.title || "ویرایش اقامتگاه"}
          </h2>
          <span className="font-mono text-[11px] text-muted">
            شناسه: {stay.id} · {stay.cities?.name || "بدون شهر"}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Link to="/admin/stays" className="flex items-center gap-x-1.5 rounded-2xl border border-border bg-card px-4 py-2.5 text-xs font-PeydaBold text-main transition-all hover:border-primary/50">
            <HiArrowRight className="text-sm text-primary" />
            بازگشت
          </Link>
          <button type="submit" disabled={isSaving} className="flex cursor-pointer items-center gap-x-1.5 rounded-2xl bg-primary px-5 py-2.5 text-xs font-PeydaBold text-white shadow-lg shadow-primary/30 transition-all hover:bg-primary-hover disabled:opacity-50">
            <HiCheck className="text-base" />
            {isSaving ? "در حال ذخیره..." : "ذخیره تغییرات"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <StayMediaManager
            coverImage={coverImage}
            gallery={gallery}
            onCoverChange={handleCoverChange}
            onAddGallery={handleAddGallery}
            onRemoveGallery={handleRemoveGallery}
          />
        </div>
        <div className="lg:col-span-7">
          <StayDetailsForm
            form={form}
            options={options}
            settings={settings}
            amenityIds={amenityIds}
            ruleIds={ruleIds}
            onChange={handleChange}
            onToggleAmenity={(id) => toggleId(amenityIds, setAmenityIds, id)}
            onToggleRule={(id) => toggleId(ruleIds, setRuleIds, id)}
          />
        </div>
      </div>
    </form>
  );
}
