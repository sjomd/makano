import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import AdminModal from "../ui/AdminModal";
import StaysToolbar from "./StaysToolbar";
import StaysList from "./StaysList";
import CreateStayModal from "./CreateStayModal";
import { useAdminStays } from "@/hooks/stays/useAdminStays";
import { useCreateStay } from "@/hooks/stays/useCreateStay";
import { useToggleStayStatus } from "@/hooks/stays/useToggleStayStatus";
import NeonSpinner from "@/ui/NeonSpinner";
import { normalizeSearch } from "./staysData";

export default function AdminStaysPage() {
  const navigate = useNavigate();
  const { stays, isLoading, isError, error } = useAdminStays();
  const { createStay, isPending: isCreating } = useCreateStay();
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

  async function handleCreateStay(payload) {
    const stay = await createStay(payload);
    navigate("/admin/stays/" + stay.id);
  }

  async function handleToggleStatus(stay) {
    await setStayActive({
      id: stay.id,
      isActive: !stay.is_active,
    });
  }

  if (isLoading) return <NeonSpinner />;

  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-5 text-sm text-rose-400">
        دریافت اقامتگاه‌ها ناموفق بود: {error?.message}
      </div>
    );
  }

  return (
    <AdminModal>
      <div className="space-y-4">
        <AdminModal.Open opens="create-stay">
          <StaysToolbar
            search={search}
            onSearchChange={setSearch}
            searchBy={searchBy}
            onSearchByChange={setSearchBy}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
          />
        </AdminModal.Open>

        <StaysList
          stays={filteredStays}
          onToggleStatus={handleToggleStatus}
          isUpdating={isUpdatingStatus}
        />
      </div>

      <AdminModal.Window name="create-stay" title="ایجاد اقامتگاه جدید">
        <CreateStayModal
          onCreate={handleCreateStay}
          isPending={isCreating}
        />
      </AdminModal.Window>
    </AdminModal>
  );
}
