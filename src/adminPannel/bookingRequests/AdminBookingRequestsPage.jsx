import { useEffect, useMemo, useState } from "react";
import { HiOutlineSearch } from "react-icons/hi";
import { useGetBookingRequests } from "@/hooks/bookings/useGetBookingRequests";
import StayRequestRow from "./StayRequestRow";
import NeonSpinner from "@/ui/NeonSpinner";

export default function AdminBookingRequestsPage() {
  const { bookingRequests = [], isLoading, error } = useGetBookingRequests();
  const [search, setSearch] = useState("");
  const [openStayId, setOpenStayId] = useState(null);

  const groups = useMemo(
    () =>
      bookingRequests.map(({ stay, requests = [] }) => ({
        stayId: stay?.id,
        stayTitle: stay?.title ?? "اقامتگاه",
        city: stay?.cities?.name ?? "",
        requests: requests.map((request) => ({
          ...request,
          guestName: request.customer?.full_name ?? request.guestName ?? "مهمان",
          phone: request.customer?.phone ?? request.phone ?? "",
          bookingCode: request.booking_code,
        })),
      })),
    [bookingRequests],
  );

  const filteredGroups = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return groups;

    return groups
      .map((group) => {
        const stayMatch = [group.stayTitle, group.city, String(group.stayId)]
          .some((value) => value.toLowerCase().includes(query));
        if (stayMatch) return group;

        const requests = group.requests.filter((request) =>
          [request.guestName, request.bookingCode, String(request.id)]
            .some((value) => String(value ?? "").toLowerCase().includes(query)),
        );
        return requests.length ? { ...group, requests } : null;
      })
      .filter(Boolean);
  }, [groups, search]);

  useEffect(() => {
    if (!openStayId && filteredGroups[0]) setOpenStayId(filteredGroups[0].stayId);
  }, [filteredGroups, openStayId]);

  if (isLoading) return <NeonSpinner />;
  if (error) return <p className="text-xs text-rose-400">خطا در دریافت درخواست‌ها</p>;

  return (
    <div className="space-y-4">
      <div className="bg-card border border-border rounded-2xl p-3.5 sm:p-4 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <HiOutlineSearch className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted text-[16px] pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="جستجوی اقامتگاه، شهر، کد رزرو یا مسافر..."
            className="w-full bg-base border border-border focus:border-primary rounded-2xl pr-10 pl-4 py-2.5 text-xs text-main outline-none transition-all"
          />
        </div>
        <span className="text-xs text-muted font-PeydaMedium px-1">
          {filteredGroups.length} اقامتگاه
        </span>
      </div>

      {!filteredGroups.length ? (
        <div className="bg-card border border-border rounded-2xl p-10 text-center text-xs font-PeydaBold text-main">
          درخواستی یافت نشد
        </div>
      ) : (
        <div className="space-y-3">
          {filteredGroups.map((group) => (
            <StayRequestRow
              key={group.stayId}
              group={group}
              isOpen={openStayId === group.stayId}
              onToggle={() =>
                setOpenStayId((previous) =>
                  previous === group.stayId ? null : group.stayId,
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
