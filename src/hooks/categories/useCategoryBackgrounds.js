import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/services/supabase";

export function useCategoryBackgrounds() {
  const { data: backgrounds = [], isLoading, error } = useQuery({
    queryKey: ["home-category-backgrounds"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("home_category_backgrounds")
        .select("category_key,image_url,storage_path");
      if (error) throw error;
      return data || [];
    },
    staleTime: 5 * 60 * 1000,
  });

  const backgroundMap = Object.fromEntries(
    backgrounds.map((item) => [item.category_key, item.image_url]),
  );

  return { backgrounds, backgroundMap, isLoading, error };
}
