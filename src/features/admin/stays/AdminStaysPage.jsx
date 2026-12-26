import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import StaysToolbar from "./StaysToolbar";
import StaysList from "./StaysList";
import { useAdminStays } from "@/hooks/stays/useAdminStays";
import { useToggleStayStatus } from "@/hooks/stays/useToggleStayStatus";
import { StayGridSkeleton } from "@/ui/Skeletons";
import { normalizeSearch } from "./staysData";
import { useConfirm } from "@/context/ConfirmContext";

export default function AdminStaysPage() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const { stays, isLoading, isError, error } = useAdminStays();
  const { setStayActive, isPending: isUpdatingStatus } = useToggleStayStatus();

  const [search, setSearch] = useState("");
  const [searchBy, setSearchBy] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredStays = useMemo(() => {
    const query = normalizeSearch(search);

    return stays.filter((stay) => {
      const statusMatches =
        statusFilter === "all" ||
        (statusFilter === "active" && stay.is_active) ||
        (statusFilter === "inactive" && !stay.is_active);

      if (!statusMatches) return false;
      if (!query) return true;

      const titleMatches = normalizeSearch(stay.title).includes(query);
      const cityMatches = normalizeSearch(stay.cities?.name).includes(query);
      const idMatches = String(stay.id).includes(query);

      if (searchBy === "title") return titleMatches;
      if (searchBy === "city") return cityMatches;
      if (searchBy === "id") return idMatches;

      return titleMatches || cityMatches || idMatches;
    });
  }, [stays, search, searchBy, statusFilter]);

  async function handleToggleStatus(stay) {
    const nextActive = !stay.is_active;
    const confirmed = await confirm({
      title: nextActive ? "فعال‌سازی اقامتگاه" : "غیرفعال‌سازی اقامتگاه",
      message: nextActive
        ? `اقامتگاه «${stay.title}» دوباره در سایت نمایش داده شود؟`
        : `اقامتگاه «${stay.title}» از نمایش در سایت خارج شود؟`,
      confirmText: nextActive ? "بله، فعال شود" : "بله، غیرفعال شود",
      danger: !nextActive,
    });
    if (!confirmed) return;
    await setStayActive({ id: stay.id, isActive: nextActive });
  }

  if (isLoading) return <StayGridSkeleton count={8} />;

  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-5 text-sm text-rose-400">
        دریافت اقامتگاه‌ها ناموفق بود: {error?.message}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <StaysToolbar
        search={search}
        onSearchChange={setSearch}
        searchBy={searchBy}
        onSearchByChange={setSearchBy}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onClick={() => navigate("/admin/stays/new")}
      />

      <StaysList
        stays={filteredStays}
        onToggleStatus={handleToggleStatus}
        isUpdating={isUpdatingStatus}
      />
    </div>
  );
}
