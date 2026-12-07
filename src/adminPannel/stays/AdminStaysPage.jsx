import { useMemo, useState } from "react";

import StaysToolbar from "./StaysToolbar";
import StaysList from "./StaysList";
import CreateStayModal from "./CreateStayModal";
import { useStays } from "@/hooks/stays/useStays";
import NeonSpinner from "@/ui/NeonSpinner";

export default function AdminStaysPage() {
  const { stays, isLoading } = useStays();
  const [search, setSearch] = useState("");
  const [searchBy, setSearchBy] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const filteredStays = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stays.filter((s) => {
      const matchStatus = statusFilter === "all" || s.status === statusFilter;
      if (!q) return matchStatus;

      const targetMap = {
        title: s.title.toLowerCase().includes(q),
        city: s.city.toLowerCase().includes(q),
        id: s.id.toLowerCase().includes(q),
        all:
          s.title.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q),
      };
      return matchStatus && (targetMap[searchBy] ?? targetMap.all);
    });
  }, [stays, search, searchBy, statusFilter]);

  if (isLoading) return <NeonSpinner />;

  return (
    <div className="space-y-4">
      <StaysToolbar
        search={search}
        onSearchChange={setSearch}
        searchBy={searchBy}
        onSearchByChange={setSearchBy}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onOpenCreateModal={() => setIsCreateOpen(true)}
      />

      <StaysList stays={filteredStays} />

      <CreateStayModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        // onCreate={handleCreateStay}
      />
    </div>
  );
}
