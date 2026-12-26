import { useMemo, useState } from "react";

import AdminModal from "../ui/AdminModal";
import CitiesToolbar from "./CitiesToolbar";
import CityItem from "./CityItem";
import CityFormModal from "./CityFormModal";
import { DeleteCityConfirm } from "./DeleteCityConfirm";

import { useAllCities } from "@/hooks/cities/useAllCities";
import { useCreateCity } from "@/hooks/cities/useCreateCity";
import { useUpdateCity } from "@/hooks/cities/useUpdateCity";
import { useDeleteCity } from "@/hooks/cities/useDeleteCity";
import { AdminTableSkeleton, Skeleton } from "@/ui/Skeletons";

const norm = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک");

export default function AdminCitiesPage() {
  const [search, setSearch] = useState("");
  const [editingCity, setEditingCity] = useState(null);
  const [deletingCity, setDeletingCity] = useState(null);

  const { allCities, isLoading, isError } = useAllCities();

  const { createCity, isPending: isCreating } = useCreateCity();

  const { updateCity, isPending: isUpdating } = useUpdateCity();

  const { deleteCity, isPending: isDeleting } = useDeleteCity();

  const filteredCities = useMemo(() => {
    const query = norm(search);

    if (!query) return allCities;

    return allCities.filter((city) =>
      [city.name, city.slug].some((value) => norm(value).includes(query)),
    );
  }, [allCities, search]);

  async function handleSaveCity(payload) {
    if (editingCity) {
      await updateCity({
        id: editingCity.id,
        name: payload.name,
        slug: payload.slug,
        isNorthern: payload.isNorthern,
        imageFile: payload.imageFile,
        removeImage: payload.removeImage,
        currentImageUrl: payload.currentImageUrl,
      });
    } else {
      await createCity(payload);
    }

    setEditingCity(null);
  }

  async function handleDeleteCity(city) {
    await deleteCity(city);
    setDeletingCity(null);
  }

  function handleOpenCreate() {
    setEditingCity(null);
  }

  if (isLoading) {
    return (
      <AdminModal>
        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex items-center justify-between"><Skeleton className="h-10 w-48" /><Skeleton className="h-10 w-32 rounded-xl" /></div>
          <AdminTableSkeleton rows={6} columns={4} />
        </div>
      </AdminModal>
    );
  }

  if (isError) {
    return (
      <AdminModal>
        <div className="p-8 text-center text-sm text-rose-400">
          دریافت اطلاعات شهرها با مشکل مواجه شد.
        </div>
      </AdminModal>
    );
  }

  return (
    <AdminModal>
      <div className="space-y-4">
        <CitiesToolbar
          search={search}
          onSearchChange={setSearch}
          onOpenCreate={handleOpenCreate}
        />

        {!filteredCities.length ? (
          <div className="bg-card border border-border rounded-2xl p-8 text-center shadow-xl">
            <p className="text-xs sm:text-sm font-PeydaBold text-main">
              شهری با این مشخصات یافت نشد
            </p>
          </div>
        ) : (
          <div className="md:bg-card md:border md:border-border md:rounded-[28px] md:p-5 md:shadow-xl">
            <div className="max-h-[calc(100vh-15rem)] overflow-y-auto overscroll-contain hide-scrollbar">
              <div className="hidden md:grid md:grid-cols-12 gap-3 px-3 pb-3 border-b border-border/70 text-[11px] text-muted font-PeydaMedium sticky top-0 bg-card z-10">
                <span className="col-span-5">شهر</span>
                <span className="col-span-3">اسلاگ</span>
                <span className="col-span-2">اقامتگاه</span>
                <span className="col-span-2 text-left pl-2">عملیات</span>
              </div>

              <div className="space-y-2.5 md:space-y-0">
                {filteredCities.map((city) => (
                  <CityItem
                    key={city.id}
                    city={city}
                    onSelectEdit={setEditingCity}
                    onSelectDelete={setDeletingCity}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <AdminModal.Window
        name="city-form"
        title={
          editingCity ? `ویرایش شهر «${editingCity.name}»` : "افزودن شهر جدید"
        }
      >
        <CityFormModal
          city={editingCity}
          onSave={handleSaveCity}
          onClose={() => setEditingCity(null)}
          isPending={isCreating || isUpdating}
        />
      </AdminModal.Window>

      <AdminModal.Window name="delete-city" title="تأیید حذف شهر">
        <DeleteCityConfirm
          city={deletingCity}
          onConfirm={handleDeleteCity}
          onClose={() => setDeletingCity(null)}
          isPending={isDeleting}
        />
      </AdminModal.Window>
    </AdminModal>
  );
}
