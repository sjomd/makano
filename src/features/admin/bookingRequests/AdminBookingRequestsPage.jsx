import { useEffect, useMemo, useState } from "react";
import { ListRowsSkeleton } from "@/ui/Skeletons";
import { HiOutlineSearch } from "react-icons/hi";
import { useGetBookingRequests } from "@/hooks/bookings/useGetBookingRequests";

// import { useApproveBooking } from "@/hooks/bookings/useApproveBooking"; // هوک تایید خودت
import StayRequestRow from "./StayRequestRow";


export default function AdminBookingRequestsPage() {
  const { bookingRequests = [], isLoading, error } = useGetBookingRequests();

  const [search, setSearch] = useState("");
  const [openStayId, setOpenStayId] = useState(null);

  const groups = useMemo(
    () =>
      bookingRequests.map(({ stay, requests = [] }) => ({
        stayId: stay.id,
        stayTitle: stay.title,
        city: stay.cities?.name ?? "",
        requests: requests.map((req) => ({
          ...req,
          id: req.id,
          guestName: req.customer?.full_name ?? "کاربر ناشناس",
          phone: req.customer?.phone ?? "",
          bookingCode: req.booking_code,
        })),
      })),
    [bookingRequests],
  );

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return groups;

    return groups
      .map((g) => {
        const stayMatch = [g.stayTitle, g.city, String(g.stayId)].some((v) =>
          v.toLowerCase().includes(q),
        );
        if (stayMatch) return g;

        const reqs = g.requests.filter((r) =>
          [r.guestName, r.bookingCode, String(r.id)].some((v) =>
            String(v ?? "")
              .toLowerCase()
              .includes(q),
          ),
        );
        return reqs.length ? { ...g, requests: reqs } : null;
      })
      .filter(Boolean);
  }, [groups, search]);

  useEffect(() => {
    if (!openStayId && filteredGroups[0])
      setOpenStayId(filteredGroups[0].stayId);
  }, [filteredGroups, openStayId]);

  if (isLoading) return <ListRowsSkeleton count={5} />;
  if (error)
    return <p className="text-xs text-rose-400">خطا در دریافت درخواست‌ها</p>;

  return (
    <div className="space-y-4">
      <div className="bg-card border border-border rounded-2xl p-3.5 sm:p-4 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <HiOutlineSearch className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted text-[16px] pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی اقامتگاه، شهر، کد رزرو یا مسافر..."
            className="w-full bg-base border border-border focus:border-primary rounded-2xl pr-10 pl-4 py-2.5 text-xs text-main outline-none transition-all"
          />
        </div>
        <span className="text-xs text-muted font-PeydaMedium px-1">
          {filteredGroups.length} اقامتگاه فعال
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
                setOpenStayId((prev) =>
                  prev === group.stayId ? null : group.stayId,
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
