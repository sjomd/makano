import { supabase } from "./supabase";

export async function getStayReviews(stayId) {
  const { data, error } = await supabase.rpc("get_stay_reviews", {
    p_stay_id: Number(stayId),
  });

  if (error) throw new Error("نظرات اقامتگاه بارگذاری نشد: " + error.message);
  return data ?? [];
}

export async function createStayReview({ stayId, rating, comment }) {
  const { data, error } = await supabase.rpc("create_stay_review", {
    p_stay_id: Number(stayId),
    p_rating: rating,
    p_comment: comment,
  });

  if (error) throw new Error(error.message);
  return data;
}
