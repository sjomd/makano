import { supabase, supabaseUrl } from "./supabase";
import { processImage } from "@/utils/image/proccessImage";

const BUCKET = "cities-images";
const CITY_IMAGE_FOLDER = "cities";

// Extract Storage path from public URL
function getCityImagePath(publicUrl) {
  if (!publicUrl) return null;

  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const index = publicUrl.indexOf(marker);

  if (index === -1) return null;

  try {
    return decodeURIComponent(
      publicUrl.slice(index + marker.length).split("?")[0],
    );
  } catch {
    return null;
  }
}

// Upload image to Storage
async function uploadCityImage(file) {
  if (!file) return null;

  const processedFile = await processImage(file, "city");

  const filePath = `${CITY_IMAGE_FOLDER}/${crypto.randomUUID()}.webp`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, processedFile, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: false,
    });

  if (error) throw error;

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET).getPublicUrl(filePath);

  return {
    path: filePath,
    url: publicUrl,
  };
}

// Remove image from Storage
async function removeCityImage(imageUrl) {
  const path = getCityImagePath(imageUrl);

  if (!path) return;

  const { error } = await supabase.storage.from(BUCKET).remove([path]);

  if (error) {
    console.error("City image removal failed:", error);
  }
}

// GET ALL CITIES
export async function getAllCities() {
  const { data, error } = await supabase
    .from("cities")
    .select("*")
    .order("name");

  if (error) throw error;

  return data;
}

// GET CITY OPTIONS FOR STAY FORMS
export async function getStayFormCities() {
  const { data, error } = await supabase
    .from("cities")
    .select("id, name")
    .order("name");

  if (error) throw error;
  return data ?? [];
}

// GET REGULAR CITIES
export async function getRegularCities() {
  const { data, error } = await supabase
    .from("cities")
    .select("*")
    .eq("is_northern", false)
    .order("name");

  if (error) throw error;

  const northCard = {
    id: "north-region-card",
    name: "شمال ایران",
    slug: "northern-stays",
    image_url: `${supabaseUrl}/storage/v1/object/public/${BUCKET}/shomal.jpg`,
    is_northern: true,
  };

  return [...data, northCard];
}

// GET NORTHERN CITIES
export async function getNorthernCities() {
  const { data, error } = await supabase
    .from("cities")
    .select("*")
    .eq("is_northern", true)
    .order("name");

  if (error) throw error;

  return data;
}

// CREATE CITY
export async function createCity({
  name,
  slug,
  isNorthern = false,
  imageFile = null,
}) {
  let uploadedImage = null;

  try {
    if (imageFile) {
      uploadedImage = await uploadCityImage(imageFile);
    }

    const { data, error } = await supabase.rpc("create_city", {
      p_name: name.trim(),
      p_slug: slug.trim(),
      p_image_url: uploadedImage?.url ?? null,
      p_is_northern: isNorthern,
    });

    if (error) throw error;

    return data;
  } catch (error) {
    if (uploadedImage) {
      await removeCityImage(uploadedImage.url);
    }

    throw error;
  }
}

// UPDATE CITY
export async function updateCity({
  id,
  name,
  slug,
  isNorthern = false,
  imageFile = null,
  currentImageUrl = null,
  removeImage = false,
}) {
  let uploadedImage = null;

  try {
    if (imageFile) {
      uploadedImage = await uploadCityImage(imageFile);
    }

    const nextImageUrl = removeImage
      ? null
      : (uploadedImage?.url ?? currentImageUrl ?? null);

    const { data, error } = await supabase.rpc("update_city", {
      p_city_id: id,
      p_name: name.trim(),
      p_slug: slug.trim(),
      p_image_url: nextImageUrl,
      p_is_northern: isNorthern,
    });

    if (error) throw error;

    // Delete old image only after successful database update
    if (
      currentImageUrl &&
      currentImageUrl !== nextImageUrl &&
      (uploadedImage || removeImage)
    ) {
      await removeCityImage(currentImageUrl);
    }

    return data;
  } catch (error) {
    // Rollback newly uploaded image if RPC fails
    if (uploadedImage) {
      await removeCityImage(uploadedImage.url);
    }

    throw error;
  }
}

// DELETE CITY
export async function deleteCity({ id, imageUrl }) {
  const { data, error } = await supabase.rpc("delete_city", {
    p_city_id: id,
  });

  if (error) throw error;

  // Remove image after successful database deletion
  if (imageUrl) {
    await removeCityImage(imageUrl);
  }

  return data;
}
