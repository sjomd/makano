import { supabase } from "./supabase";
import { processImage } from "@/utils/image/proccessImage";
import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian";
import gregorian from "react-date-object/calendars/gregorian";

const STAY_BUCKET = "stays-images";
const STAY_SELECT =
  "*, cities:city_id(id, name, slug), property_types(id, name, slug), " +
  "region_types(id, name, slug), property_amenity(amenity_id, amenities(id, name, slug)), " +
  "property_rule(rule_id, rules(id, name, slug)), stay_images(id, image_url, display_order)";

const RELATION_MAP = {
  city: "cities.slug",
  property_type: "property_types.slug",
  region_type: "region_types.slug",
  amenities: "property_amenity.amenities.slug",
  rules: "property_rule.rules.slug",
};

function sortStayImages(stay) {
  if (stay?.stay_images) {
    stay.stay_images.sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
  }
  return stay;
}

function getStayStoragePath(publicUrl) {
  if (!publicUrl) return null;
  const marker = "/storage/v1/object/public/" + STAY_BUCKET + "/";
  const index = publicUrl.indexOf(marker);
  if (index === -1) return null;

  try {
    return decodeURIComponent(publicUrl.slice(index + marker.length).split("?")[0]);
  } catch {
    return null;
  }
}

async function uploadStayImage(file, stayId, folder) {
  const processedFile = await processImage(file, "stay");
  const filePath = "stays/" + stayId + "/" + folder + "/" + crypto.randomUUID() + ".webp";

  const { error } = await supabase.storage.from(STAY_BUCKET).upload(filePath, processedFile, {
    contentType: "image/webp",
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw error;

  const { data } = supabase.storage.from(STAY_BUCKET).getPublicUrl(filePath);
  return { path: filePath, url: data.publicUrl };
}

async function removeStayStorageImage(publicUrl) {
  const path = getStayStoragePath(publicUrl);
  if (!path) return;

  const { error } = await supabase.storage.from(STAY_BUCKET).remove([path]);
  if (error) console.error("Stay image removal failed:", error);
}

export async function getStayPriceBounds() {
  const { data, error } = await supabase
    .from("stays")
    .select("price_per_night")
    .eq("is_active", true)
    .not("price_per_night", "is", null);

  if (error) throw new Error("محدوده قیمت اقامتگاه‌ها دریافت نشد: " + error.message);

  const prices = (data ?? [])
    .map((stay) => Number(stay.price_per_night))
    .filter((price) => Number.isFinite(price) && price > 0);

  if (!prices.length) return { min: 0, max: 0 };

  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
  };
}

export async function getStays({ filters = [], sortBy = {} }) {
  const checkInFilter = filters.find((filter) => filter.field === "check_in");
  const checkOutFilter = filters.find((filter) => filter.field === "check_out");
  const stayFilters = filters.filter((filter) => !["check_in", "check_out"].includes(filter.field));
  const toGregorianDate = (value) => new DateObject({ date: value, calendar: persian }).convert(gregorian).format("YYYY-MM-DD");
  const activeFilterFields = new Set(stayFilters.map((filter) => filter.field));
  const inner = (fieldKey) => (activeFilterFields.has(fieldKey) ? "!inner" : "");
  const selectQuery =
    "*, cities:city_id" + inner("city") + "(id, name, slug), " +
    "property_types" + inner("property_type") + "(id, name, slug), " +
    "region_types" + inner("region_type") + "(id, name, slug), " +
    "property_amenity" + inner("amenities") + "(amenities" + inner("amenities") + "(id, name, slug)), " +
    "property_rule" + inner("rules") + "(rules" + inner("rules") + "(id, name, slug))";

  let query = supabase.from("stays").select(selectQuery).eq("is_active", true);

  stayFilters.forEach(({ field, operator, value }) => {
    const targetColumn = RELATION_MAP[field] || field;
    if (operator === "in" || Array.isArray(value)) {
      query = query.in(targetColumn, Array.isArray(value) ? value : [value]);
    } else if (typeof query[operator] === "function") {
      query = query[operator](targetColumn, value);
    } else {
      query = query.eq(targetColumn, value);
    }
  });

  if (sortBy?.field && sortBy?.direction && sortBy.direction !== "undefined") {
    query = query.order(sortBy.field, { ascending: sortBy.direction === "asc" });
  }

  const { data, error } = await query;
  if (error) throw new Error("اقامتگاه‌ها بارگذاری نشدند: " + error.message);

  if (!checkInFilter?.value || !checkOutFilter?.value) return data ?? [];

  const checkIn = toGregorianDate(checkInFilter.value);
  const checkOut = toGregorianDate(checkOutFilter.value);

  const availabilityResults = await Promise.all(
    (data ?? []).map(async (stay) => {
      const { data: unavailableRanges, error: availabilityError } =
        await supabase.rpc("get_stay_unavailable_dates", { p_stay_id: stay.id });
      if (availabilityError) {
        throw new Error("بررسی ظرفیت اقامتگاه‌ها با مشکل روبه‌رو شد: " + availabilityError.message);
      }
      const hasOverlap = (unavailableRanges ?? []).some(
        (range) => checkIn < range.check_out && checkOut > range.check_in,
      );
      return hasOverlap ? null : stay;
    }),
  );

  return availabilityResults.filter(Boolean);
}

export async function getRandomFeaturedStay() {
  const { count, error: countError } = await supabase
    .from("stays")
    .select("*", { count: "exact", head: true })
    .eq("is_active", true);

  if (countError) throw new Error("خطا در شمارش اقامتگاه‌ها: " + countError.message);
  if (!count) return null;

  const randomIndex = Math.floor(Math.random() * count);
  const { data, error } = await supabase
    .from("stays")
    .select(STAY_SELECT)
    .eq("is_active", true)
    .range(randomIndex, randomIndex)
    .single();

  if (error) throw new Error("اقامتگاه پیشنهادی بارگذاری نشد: " + error.message);
  return sortStayImages(data);
}

export async function getAmenities() {
  const { data, error } = await supabase.from("amenities").select("*").order("name");
  if (error) throw error;
  return data;
}

export async function getPropertyTypes() {
  const { data, error } = await supabase.from("property_types").select("*").order("name");
  if (error) throw error;
  return data;
}

export async function getRegionTypes() {
  const { data, error } = await supabase.from("region_types").select("*").order("name");
  if (error) throw error;
  return data;
}

export async function getRules() {
  const { data, error } = await supabase.from("rules").select("*").order("name");
  if (error) throw error;
  return data;
}

export async function getStay(id) {
  const { data, error } = await supabase
    .from("stays")
    .select(STAY_SELECT)
    .eq("id", id)
    .eq("is_active", true)
    .single();

  if (error) throw new Error("اطلاعات اقامتگاه بارگذاری نشد: " + error.message);
  return sortStayImages(data);
}

export async function getAdminStays() {
  const { data, error } = await supabase
    .from("stays")
    .select(STAY_SELECT)
    .order("created_at", { ascending: false });

  if (error) throw new Error("فهرست اقامتگاه‌ها بارگذاری نشد: " + error.message);
  return (data ?? []).map(sortStayImages);
}

export async function getAdminStay(id) {
  const { data, error } = await supabase
    .from("stays")
    .select(STAY_SELECT)
    .eq("id", id)
    .single();

  if (error) throw new Error("اطلاعات اقامتگاه بارگذاری نشد: " + error.message);
  return sortStayImages(data);
}

export async function getStayFormOptions() {
  const [cities, propertyTypes, regionTypes, amenities, rules] = await Promise.all([
    supabase.from("cities").select("id, name").order("name"),
    supabase.from("property_types").select("id, name").order("name"),
    supabase.from("region_types").select("id, name").order("name"),
    supabase.from("amenities").select("id, name, slug").order("name"),
    supabase.from("rules").select("id, name, slug").order("name"),
  ]);

  const failed = [cities, propertyTypes, regionTypes, amenities, rules].find((item) => item.error);
  if (failed) throw failed.error;

  return {
    cities: cities.data ?? [],
    propertyTypes: propertyTypes.data ?? [],
    regionTypes: regionTypes.data ?? [],
    amenities: amenities.data ?? [],
    rules: rules.data ?? [],
  };
}

function normalizeStayPayload(form) {
  return {
    title: form.title.trim(),
    description: form.description?.trim() || null,
    property_type_id: Number(form.property_type_id),
    region_type_id: Number(form.region_type_id),
    city_id: form.city_id ? Number(form.city_id) : null,
    neighborhood: form.neighborhood?.trim() || null,
    price_per_night: Number(form.price_per_night),
    discount: Number(form.discount) || 0,
    capacity: Number(form.capacity),
    extra_capacity: Number(form.extra_capacity) || 0,
    rooms_count: Number(form.rooms_count) || 0,
    is_active: Boolean(form.is_active),
    latitude: form.latitude === "" || form.latitude == null ? null : Number(form.latitude),
    longitude: form.longitude === "" || form.longitude == null ? null : Number(form.longitude),
  };
}

export async function createAdminStay({ form, amenityIds = [], ruleIds = [] }) {
  const { data: id, error } = await supabase.rpc("admin_create_stay", {
    p_stay: normalizeStayPayload(form),
    p_amenity_ids: amenityIds.map(Number),
    p_rule_ids: ruleIds.map(Number),
  });
  if (error) throw error;
  return getAdminStay(id);
}

export async function updateAdminStay({ id, form, amenityIds = [], ruleIds = [] }) {
  const { error } = await supabase.rpc("admin_update_stay", {
    p_stay_id: Number(id),
    p_stay: normalizeStayPayload(form),
    p_amenity_ids: amenityIds.map(Number),
    p_rule_ids: ruleIds.map(Number),
  });
  if (error) throw error;
  return getAdminStay(id);
}

export async function setStayActive({ id, isActive }) {
  const { data, error } = await supabase
    .from("stays")
    .update({ is_active: isActive })
    .eq("id", id)
    .select(STAY_SELECT)
    .single();

  if (error) throw error;
  return sortStayImages(data);
}

export async function saveStayMedia({
  stayId,
  coverFile,
  removeCover = false,
  currentCoverUrl = null,
  galleryFiles = [],
  removedGallery = [],
}) {
  const uploadedFiles = [];
  const insertedGalleryIds = [];
  let coverWasUpdated = false;
  let removedRowsWereDeleted = false;

  try {
    const newCover = coverFile
      ? await uploadStayImage(coverFile, stayId, "cover")
      : null;
    if (newCover) uploadedFiles.push(newCover);

    const newGallery = [];
    for (const file of galleryFiles) {
      const uploaded = await uploadStayImage(file, stayId, "gallery");
      uploadedFiles.push(uploaded);
      newGallery.push(uploaded);
    }

    if (newGallery.length) {
      const { data: lastImage, error: orderError } = await supabase
        .from("stay_images")
        .select("display_order")
        .eq("stay_id", stayId)
        .order("display_order", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (orderError) throw orderError;

      const firstOrder = (lastImage?.display_order ?? -1) + 1;
      const rows = newGallery.map((image, index) => ({
        stay_id: Number(stayId),
        image_url: image.url,
        display_order: firstOrder + index,
      }));

      const { data, error } = await supabase
        .from("stay_images")
        .insert(rows)
        .select("id");
      if (error) throw error;
      insertedGalleryIds.push(...(data ?? []).map((item) => item.id));
    }

    if (newCover || removeCover) {
      const { error } = await supabase
        .from("stays")
        .update({ cover_image: newCover?.url ?? null })
        .eq("id", stayId);
      if (error) throw error;
      coverWasUpdated = true;
    }

    const removedIds = removedGallery.map((item) => item.id).filter(Boolean);
    if (removedIds.length) {
      const { error } = await supabase
        .from("stay_images")
        .delete()
        .eq("stay_id", stayId)
        .in("id", removedIds);
      if (error) throw error;
      removedRowsWereDeleted = true;
    }

    const updatedStay = await getAdminStay(stayId);

    if ((newCover || removeCover) && currentCoverUrl) {
      await removeStayStorageImage(currentCoverUrl);
    }
    await Promise.all(
      removedGallery.map((item) => removeStayStorageImage(item.image_url)),
    );

    return updatedStay;
  } catch (error) {
    if (coverWasUpdated) {
      await supabase
        .from("stays")
        .update({ cover_image: currentCoverUrl })
        .eq("id", stayId);
    }

    if (insertedGalleryIds.length) {
      await supabase.from("stay_images").delete().in("id", insertedGalleryIds);
    }

    if (removedRowsWereDeleted && removedGallery.length) {
      const restoreRows = removedGallery.map((item) => ({
        id: item.id,
        stay_id: Number(stayId),
        image_url: item.image_url,
        display_order: item.display_order ?? 0,
      }));
      await supabase.from("stay_images").insert(restoreRows);
    }

    await Promise.all(uploadedFiles.map((file) => removeStayStorageImage(file.url)));
    throw error;
  }
}

export async function getRelatedStays(currentStay) {
  if (!currentStay?.id) return [];

  const conditions = [];
  if (currentStay.city_id) conditions.push(`city_id.eq.${currentStay.city_id}`);
  if (currentStay.property_type_id) {
    conditions.push(`property_type_id.eq.${currentStay.property_type_id}`);
  }
  if (currentStay.region_type_id) {
    conditions.push(`region_type_id.eq.${currentStay.region_type_id}`);
  }

  if (!conditions.length) return [];

  const { data, error } = await supabase
    .from("stays")
    .select(STAY_SELECT)
    .eq("is_active", true)
    .neq("id", currentStay.id)
    .or(conditions.join(","))
    .limit(30);

  if (error) throw new Error("اقامتگاه‌های مشابه بارگذاری نشدند: " + error.message);

  const currentPrice = Number(currentStay.price_per_night) || 0;
  const currentCapacity = Number(currentStay.capacity) || 0;

  return (data ?? [])
    .map((stay) => {
      let score = 0;

      if (currentStay.city_id && stay.city_id === currentStay.city_id) score += 5;
      if (
        currentStay.property_type_id &&
        stay.property_type_id === currentStay.property_type_id
      ) score += 4;
      if (
        currentStay.region_type_id &&
        stay.region_type_id === currentStay.region_type_id
      ) score += 2;

      const price = Number(stay.price_per_night) || 0;
      if (currentPrice && price && Math.abs(price - currentPrice) / currentPrice <= 0.3) {
        score += 1;
      }

      const capacity = Number(stay.capacity) || 0;
      if (currentCapacity && capacity && Math.abs(capacity - currentCapacity) <= 2) {
        score += 1;
      }

      return { ...sortStayImages(stay), similarityScore: score };
    })
    .sort((a, b) => {
      if (b.similarityScore !== a.similarityScore) {
        return b.similarityScore - a.similarityScore;
      }
      return new Date(b.created_at) - new Date(a.created_at);
    })
    .slice(0, 8);
}
