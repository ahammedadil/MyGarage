import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, Send } from "lucide-react";
import { toast } from "sonner";
import { getBookings, updateBookingStatus } from "@/api/bookingApi";
import { getErrorMessage } from "@/api/axiosClient";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DataToolbar } from "@/components/shared/DataToolbar";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { NotifyCustomerModal } from "@/components/shared/NotifyCustomerModal";
import { formatDate } from "@/lib/utils";

const STATUS_OPTIONS = ["confirmed", "in-progress", "completed", "cancelled"];

export function ReceptionistBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notifyBooking, setNotifyBooking] = useState(null);

  const loadBookings = async () => {
    try {
      const res = await getBookings();
      setBookings(res.bookings || []);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to load bookings"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchStatus = statusFilter === "all" || b.status === statusFilter;
      const text = `${b.serviceType} ${b.customer?.name || ""} ${
        b.customer?.phone || ""
      } ${b.vehicle?.make || ""} ${b.vehicle?.model || ""} ${
        b.vehicle?.registrationNumber || ""
      }`.toLowerCase();
      return matchStatus && (!q || text.includes(q));
    });
  }, [bookings, search, statusFilter]);

  const handleStatusUpdate = async (bookingId, status) => {
    try {
      await updateBookingStatus(bookingId, status);
      toast.success(`Booking marked as ${status}`);
      await loadBookings();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update status"));
    }
  };

  return (
    <DashboardLayout
      title="Booking Management"
      subtitle="Confirm customer bookings and coordinate workshop schedule"
    >
      <DataToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search customer, phone, vehicle, or service..."
        filterValue={statusFilter}
        onFilterChange={setStatusFilter}
        filterOptions={[
          { value: "all", label: "All Statuses" },
          { value: "pending", label: "Pending" },
          { value: "confirmed", label: "Confirmed" },
          { value: "in-progress", label: "In Progress" },
          { value: "completed", label: "Completed" },
          { value: "cancelled", label: "Cancelled" },
        ]}
      />

      {loading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No bookings found"
          description="No bookings match your current search or filter."
        />
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Service & Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((b) => (
                <TableRow key={b._id}>
                  <TableCell>
                    <p className="font-medium">{b.customer?.name || "—"}</p>
                    <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">
                      {b.customer?.phone || b.customer?.email || "—"}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm">
                      {b.vehicle?.make} {b.vehicle?.model}
                    </p>
                    <p className="text-xs text-[#616161] dark:text-[#A1A1AA] tabular-nums">
                      {b.vehicle?.registrationNumber}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{b.serviceType}</p>
                    <p className="text-xs text-[#616161] dark:text-[#A1A1AA] tabular-nums">
                      {formatDate(b.bookingDate)}
                    </p>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={b.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setNotifyBooking(b)}
                        title="Notify customer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Notify
                      </Button>
                      {b.status === "pending" && (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => handleStatusUpdate(b._id, "confirmed")}
                        >
                          Confirm
                        </Button>
                      )}
                      <Select
                        value={
                          STATUS_OPTIONS.includes(b.status) ? b.status : ""
                        }
                        onChange={(e) => {
                          if (e.target.value) {
                            handleStatusUpdate(b._id, e.target.value);
                          }
                        }}
                        className="h-8 w-auto text-xs"
                      >
                        {!STATUS_OPTIONS.includes(b.status) && (
                          <option value="" disabled>
                            Update...
                          </option>
                        )}
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <NotifyCustomerModal
        booking={notifyBooking}
        open={Boolean(notifyBooking)}
        onClose={() => setNotifyBooking(null)}
        onSent={loadBookings}
      />
    </DashboardLayout>
  );
}
