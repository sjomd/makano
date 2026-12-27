import { supabase } from "./supabase";

export async function getAdminStayReviews() {
  const { data, error } = await supabase.rpc("get_admin_stay_reviews");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function setStayReviewVisibility({ reviewId, isVisible }) {
  const { data, error } = await supabase.rpc("admin_set_stay_review_visibility", {
    p_review_id: reviewId,
    p_is_visible: isVisible,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function deleteStayReview(reviewId) {
  const { data, error } = await supabase.rpc("admin_delete_stay_review", {
    p_review_id: reviewId,
  });
  if (error) throw new Error(error.message);
  return data;
}
