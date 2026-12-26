import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { HiArrowRight, HiCheck } from "react-icons/hi";
import { AdminStayFormSkeleton } from "@/ui/Skeletons";
import StayMediaManager from "./StayMediaManager";
import StayDetailsForm from "./StayDetailsForm";
import { useAdminStay } from "@/hooks/stays/useAdminStay";
import { useStayFormOptions } from "@/hooks/stays/useStayFormOptions";
import { useCreateStay } from "@/hooks/stays/useCreateStay";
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

function AdminStayDetailPageContent({ stayId }) {
  const navigate = useNavigate();
  const isCreating = stayId === "new";
  const { stay, isLoading, isError, error } = useAdminStay(isCreating ? null : stayId);
  const { options, isLoading: isLoadingOptions, isError: optionsError, error: optionsQueryError } = useStayFormOptions();
  const { settings } = useGetSettings();
  const { createStay, isPending: isCreatingStay } = useCreateStay();
  const { updateStay, isPending: isUpdating } = useUpdateStay();
  const { saveMedia, isPending: isSavingMedia } = useSaveStayMedia();

  const [formOverrides, setFormOverrides] = useState({});
  const form = {
    ...(stay ? mapStayToForm(stay) : EMPTY_FORM),
    ...(isCreating && options ? {
      city_id: String(options.cities[0]?.id ?? ""),
      property_type_id: String(options.propertyTypes[0]?.id ?? ""),
      region_type_id: String(options.regionTypes[0]?.id ?? ""),
    } : {}),
    ...formOverrides,
  };
  const [amenityIdsOverride, setAmenityIdsOverride] = useState(null);
  const [ruleIdsOverride, setRuleIdsOverride] = useState(null);
  const amenityIds = amenityIdsOverride ?? (stay?.property_amenity ?? []).map((item) => item.amenity_id);
  const ruleIds = ruleIdsOverride ?? (stay?.property_rule ?? []).map((item) => item.rule_id);
  const setAmenityIds = setAmenityIdsOverride;
  const setRuleIds = setRuleIdsOverride;
  const [coverImageOverride, setCoverImageOverride] = useState(undefined);
  const coverImage = coverImageOverride === undefined
    ? (stay?.cover_image ? { preview: stay.cover_image, isExisting: true } : null)
    : coverImageOverride;
  const setCoverImage = setCoverImageOverride;
  const [removeCover, setRemoveCover] = useState(false);
  const [galleryOverride, setGalleryOverride] = useState(undefined);
  const gallery = galleryOverride ?? (stay?.stay_images ?? []).map((image) => ({
    id: image.id,
    image_url: image.image_url,
    display_order: image.display_order,
    preview: image.image_url,
    isExisting: true,
  }));
  const setGallery = setGalleryOverride;
  const [removedGallery, setRemovedGallery] = useState([]);
  const previewUrls = useRef(new Set());

  useEffect(() => {
    const urls = previewUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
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
    setFormOverrides((current) => ({ ...current, [field]: value }));
  }

  function toggleId(current, setter, id) {
    setter(current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function validateForm() {
    if (!form.title.trim()) {
      window.alert("عنوان اقامتگاه الزامی است.");
      return false;
    }
    if (!form.property_type_id || !form.region_type_id) {
      window.alert("نوع ملک و موقعیت جغرافیایی را انتخاب کنید.");
      return false;
    }
    if (!Number.isFinite(Number(form.price_per_night)) || Number(form.price_per_night) <= 0) {
      window.alert("قیمت پایه باید بیشتر از صفر باشد.");
      return false;
    }
    if (!Number.isInteger(Number(form.capacity)) || Number(form.capacity) < 1) {
      window.alert("ظرفیت پایه باید حداقل یک نفر باشد.");
      return false;
    }
    if (Number(form.extra_capacity) < 0 || Number(form.rooms_count) < 0) {
      window.alert("ظرفیت اضافه و تعداد اتاق نمی‌توانند منفی باشند.");
      return false;
    }
    if (Number(form.discount) < 0 || Number(form.discount) > 100) {
      window.alert("درصد تخفیف باید بین صفر تا صد باشد.");
      return false;
    }
    return true;
  }

  function getMediaPayload(targetStayId, currentCoverUrl = null) {
    return {
      stayId: Number(targetStayId),
      coverFile: coverImage?.file ?? null,
      removeCover: isCreating ? false : removeCover,
      currentCoverUrl,
      galleryFiles: gallery.filter((image) => image.file).map((image) => image.file),
      removedGallery: isCreating ? [] : [...removedGallery],
    };
  }

  async function handleSave(event) {
    event.preventDefault();
    if (!validateForm()) return;

    const hasMediaChanges =
      Boolean(coverImage?.file) ||
      (!isCreating && removeCover) ||
      gallery.some((image) => image.file) ||
      (!isCreating && removedGallery.length > 0);

    if (isCreating) {
      try {
        const createdStay = await createStay({ form, amenityIds, ruleIds });

        if (hasMediaChanges) {
          try {
            await saveMedia(getMediaPayload(createdStay.id));
          } catch {
            // The stay is already created; open its detail page so media can be retried.
          }
        }

        navigate("/admin/stays/" + createdStay.id, { replace: true });
      } catch {
        // Mutation hooks display the server error.
      }
      return;
    }

    try {
      await updateStay({
        id: Number(stayId),
        form,
        amenityIds,
        ruleIds,
      });

      if (hasMediaChanges) {
        const updatedStay = await saveMedia(getMediaPayload(stayId, stay.cover_image));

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

  if (isLoadingOptions || (!isCreating && isLoading)) return <AdminStayFormSkeleton />;

  if (optionsError || !options || (!isCreating && (isError || !stay))) {
    return (
      <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-5 text-sm text-rose-400">
        بارگذاری اطلاعات اقامتگاه ناموفق بود: {optionsQueryError?.message || error?.message || "دریافت گزینه‌های فرم ناموفق بود."}
      </div>
    );
  }

  const isSaving = isCreatingStay || isUpdating || isSavingMedia;

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-PeydaBlack text-main sm:text-base">
            {isCreating ? "ایجاد اقامتگاه جدید" : form.title || "ویرایش اقامتگاه"}
          </h2>
          <span className="font-mono text-[11px] text-muted">
            {isCreating
              ? "اطلاعات، امکانات و تصاویر اقامتگاه را تکمیل کنید."
              : `شناسه: ${stay.id} · ${stay.cities?.name || "بدون شهر"}`}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Link to="/admin/stays" className="flex items-center gap-x-1.5 rounded-2xl border border-border bg-card px-4 py-2.5 text-xs font-PeydaBold text-main transition-all hover:border-primary/50">
            <HiArrowRight className="text-sm text-primary" />
            بازگشت
          </Link>
          <button type="submit" disabled={isSaving} className="flex cursor-pointer items-center gap-x-1.5 rounded-2xl bg-primary px-5 py-2.5 text-xs font-PeydaBold text-white shadow-lg shadow-primary/30 transition-all hover:bg-primary-hover disabled:opacity-50">
            <HiCheck className="text-base" />
            {isSaving ? "در حال ذخیره..." : isCreating ? "ایجاد اقامتگاه" : "ذخیره تغییرات"}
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

export default function AdminStayDetailPage() {
  const { stayId } = useParams();
  return <AdminStayDetailPageContent key={stayId} stayId={stayId} />;
}
