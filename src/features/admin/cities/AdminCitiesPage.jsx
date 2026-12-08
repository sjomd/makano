import { useMemo, useState } from "react";
import AdminModal from "../ui/AdminModal";
import { INITIAL_CITIES } from "./citiesData";
import CitiesToolbar from "./CitiesToolbar";
import CityItem from "./CityItem";
import CityFormModal from "./CityFormModal";
import { DeleteCityConfirm } from "./DeleteCityConfirm";

const norm = (v) =>
  String(v ?? "")
    .trim()
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک");

export default function AdminCitiesPage() {
  const [cities, setCities] = useState(INITIAL_CITIES);
  const [search, setSearch] = useState("");
  const [editingCity, setEditingCity] = useState(null);
  const [deletingCity, setDeletingCity] = useState(null);

  const filteredCities = useMemo(() => {
    const q = norm(search);
    if (!q) return cities;
    return cities.filter((c) =>
      [c.name, c.slug, c.province].some((v) => norm(v).includes(q)),
    );
  }, [cities, search]);

  const handleSaveCity = (payload) => {
    setCities((prev) => {
      if (editingCity) {
        return prev.map((item) =>
          item.id === editingCity.id ? { ...item, ...payload } : item,
        );
      }
      return [
        {
          id: `CT-${Date.now()}-${prev.length + 1}`,
          staysCount: 0,
          ...payload,
        },
        ...prev,
      ];
    });
    setEditingCity(null);
  };

  const handleDeleteCity = (target) => {
    setCities((prev) => prev.filter((item) => item.id !== target.id));
    setDeletingCity(null);
  };

  return (
    <AdminModal>
      <div className="space-y-4">
        <CitiesToolbar
          search={search}
          onSearchChange={setSearch}
          onOpenCreate={() => setEditingCity(null)}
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
                <span className="col-span-2">استان</span>
                <span className="col-span-3">اسلاگ</span>
                <span className="col-span-1">اقامتگاه</span>
                <span className="col-span-1 text-left pl-2">عملیات</span>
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
        <CityFormModal city={editingCity} onSave={handleSaveCity} />
      </AdminModal.Window>

      <AdminModal.Window name="delete-city" title="تایید حذف شهر">
        <DeleteCityConfirm city={deletingCity} onConfirm={handleDeleteCity} />
      </AdminModal.Window>
    </AdminModal>
  );
}
