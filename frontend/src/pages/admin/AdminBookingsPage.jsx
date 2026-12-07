import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarCheck, Eye, Send, UserPlus } from "lucide-react";
import { toast } from "sonner";
import {
  assignMechanic,
  getBookings,
  updateBookingStatus,
} from "@/api/bookingApi";
import { getAllStaff } from "@/api/userApi";
import { getErrorMessage } from "@/api/axiosClient";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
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
import { BookingDetailModal } from "@/components/shared/BookingDetailModal";
import { NotifyCustomerModal } from "@/components/shared/NotifyCustomerModal";
import { formatDate } from "@/lib/utils";

const STATUS_OPTIONS = ["confirmed", "in-progress", "completed", "cancelled"];

export function AdminBookingsPage() {
  const [searchParams] = useSearchParams();
  const [bookings, setBookings] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(
    searchParams.get("status") || "all"
  );
  const [sortBy, setSortBy] = useState("newest");

  const [detailBooking, setDetailBooking] = useState(null);
  const [notifyBooking, setNotifyBooking] = useState(null);
  const [assignModal, setAssignModal] = useState(null);
  const [selectedMechanicId, setSelectedMechanicId] = useState("");
  const [assigning, setAssigning] = useState(false);

  const loadData = async () => {
    try {
      const [bRes, sRes] = await Promise.all([getBookings(), getAllStaff()]);
      setBookings(bRes.bookings || []);
      const activeMechs = (sRes.staff || []).filter(
        (s) => s.role === "mechanic" && s.isActive
      );
      setMechanics(activeMechs);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to load workshop bookings"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const workloadByMechanic = useMemo(() => {
    const counts = {};
    bookings.forEach((b) => {
      const mechId = b.assignedMechanic?._id;
      if (mechId && !["completed", "cancelled"].includes(b.status)) {
        counts[mechId] = (counts[mechId] || 0) + 1;
      }
    });
    return counts;
  }, [bookings]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = bookings.filter((b) => {
      const matchStatus = statusFilter === "all" || b.status === statusFilter;
      const text = `${b.serviceType} ${b.customer?.name || ""} ${
        b.customer?.email || ""
      } ${b.vehicle?.make || ""} ${b.vehicle?.model || ""} ${
        b.vehicle?.registrationNumber || ""
      } ${b.assignedMechanic?.name || ""}`.toLowerCase();
      return matchStatus && (!q || text.includes(q));
    });

    return [...list].sort((a, b) =>
      sortBy === "oldest"
        ? new Date(a.createdAt) - new Date(b.createdAt)
        : new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [bookings, search, statusFilter, sortBy]);

  const openAssignModal = (booking) => {
    setAssignModal(booking);
    setSelectedMechanicId(
      booking.assignedMechanic?._id || mechanics[0]?._id || ""
    );
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!selectedMechanicId) {
      toast.error("Please select an active mechanic");
      return;
    }
    setAssigning(true);
    try {
      await assignMechanic(assignModal._id, selectedMechanicId);
      toast.success("Mechanic assigned successfully");
      setAssignModal(null);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to assign mechanic"));
    } finally {
      setAssigning(false);
    }
  };

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      await updateBookingStatus(bookingId, newStatus);
      toast.success(`Status updated to ${newStatus}`);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update status"));
    }
  };

  return (
    <DashboardLayout
      title="Workshop Bookings"
      subtitle="Review bookings, assign mechanics, and update service status"
    >
      <DataToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search customer, vehicle, service, mechanic..."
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
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortOptions={[
          { value: "newest", label: "Newest first" },
          { value: "oldest", label: "Oldest first" },
        ]}
      />

      {loading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No bookings found"
          description="No workshop bookings match your current filters."
        />
      ) : (
        <>
          {/* Desktop Table */}
          <Card className="hidden overflow-hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer & Vehicle</TableHead>
                  <TableHead>Service & Date</TableHead>
                  <TableHead>Assigned Mechanic</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((booking) => {
                  const isClosed = ["completed", "cancelled"].includes(
                    booking.status
                  );
                  return (
                    <TableRow key={booking._id}>
                      <TableCell>
                        <p className="font-medium">
                          {booking.customer?.name || "Customer"}
                        </p>
                        <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">
                          {booking.vehicle
                            ? `${booking.vehicle.make} ${booking.vehicle.model} (${booking.vehicle.registrationNumber})`
                            : "—"}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">{booking.serviceType}</p>
                        <p className="text-xs text-[#616161] dark:text-[#A1A1AA] tabular-nums">
                          {formatDate(booking.bookingDate)}
                        </p>
                      </TableCell>
                      <TableCell className="text-xs">
                        {booking.assignedMechanic ? (
                          <span className="font-medium text-[#1A1A1A] dark:text-white">
                            {booking.assignedMechanic.name}
                          </span>
                        ) : (
                          <span className="text-[#8C9196]">Unassigned</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={booking.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDetailBooking(booking)}
                            title="View details"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setNotifyBooking(booking)}
                            title="Notify customer"
                          >
                            <Send className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isClosed}
                            onClick={() => openAssignModal(booking)}
                          >
                            <UserPlus className="h-3.5 w-3.5" />
                            {booking.assignedMechanic ? "Reassign" : "Assign"}
                          </Button>
                          <Select
                            value={
                              STATUS_OPTIONS.includes(booking.status)
                                ? booking.status
                                : ""
                            }
                            onChange={(e) => {
                              if (e.target.value) {
                                handleStatusChange(booking._id, e.target.value);
                              }
                            }}
                            className="h-8 w-auto text-xs"
                          >
                            {!STATUS_OPTIONS.includes(booking.status) && (
                              <option value="" disabled>
                                Set status...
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
                  );
                })}
              </TableBody>
            </Table>
          </Card>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {filtered.map((booking) => {
              const isClosed = ["completed", "cancelled"].includes(
                booking.status
              );
              return (
                <Card key={booking._id}>
                  <CardContent className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold">
                          {booking.serviceType}
                        </p>
                        <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">
                          {booking.customer?.name} •{" "}
                          <span className="tabular-nums">
                            {formatDate(booking.bookingDate)}
                          </span>
                        </p>
                      </div>
                      <StatusBadge status={booking.status} />
                    </div>
                    <p className="text-xs text-[#4B5563] dark:text-[#D4D4D8]">
                      {booking.vehicle?.make} {booking.vehicle?.model} (
                      {booking.vehicle?.registrationNumber}) • Mechanic:{" "}
                      <span className="font-medium">
                        {booking.assignedMechanic?.name || "Unassigned"}
                      </span>
                    </p>
                    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#F1F2F4] dark:border-[#2E2E32] pt-2.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDetailBooking(booking)}
                      >
                        Details
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setNotifyBooking(booking)}
                      >
                        <Send className="h-3.5 w-3.5" />
                        Notify
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={isClosed}
                        onClick={() => openAssignModal(booking)}
                      >
                        {booking.assignedMechanic ? "Reassign" : "Assign"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Booking Detail Modal */}
      <BookingDetailModal
        booking={detailBooking}
        open={Boolean(detailBooking)}
        onClose={() => setDetailBooking(null)}
        footer={
          detailBooking && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const target = detailBooking;
                  setDetailBooking(null);
                  setNotifyBooking(target);
                }}
              >
                <Send className="h-3.5 w-3.5" />
                Notify Customer
              </Button>
              {!["completed", "cancelled"].includes(detailBooking.status) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const target = detailBooking;
                    setDetailBooking(null);
                    openAssignModal(target);
                  }}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  {detailBooking.assignedMechanic
                    ? "Reassign Mechanic"
                    : "Assign Mechanic"}
                </Button>
              )}
              <Button size="sm" onClick={() => setDetailBooking(null)}>
                Close
              </Button>
            </>
          )
        }
      />

      <NotifyCustomerModal
        booking={notifyBooking}
        open={Boolean(notifyBooking)}
        onClose={() => setNotifyBooking(null)}
        onSent={loadData}
      />

      {/* Assign Mechanic Modal */}
      <Dialog
        open={Boolean(assignModal)}
        onClose={() => setAssignModal(null)}
        title="Assign Mechanic"
        description={
          assignModal
            ? `${assignModal.serviceType} — ${assignModal.vehicle?.make || ""} ${
                assignModal.vehicle?.model || ""
              } (${assignModal.vehicle?.registrationNumber || ""})`
            : ""
        }
      >
        {mechanics.length === 0 ? (
          <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">
            No active mechanics found. Create or activate a mechanic in Staff
            Management first.
          </p>
        ) : (
          <form onSubmit={handleAssign} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="mechanicSelect">Select Active Mechanic</Label>
              <Select
                id="mechanicSelect"
                value={selectedMechanicId}
                onChange={(e) => setSelectedMechanicId(e.target.value)}
                required
              >
                {mechanics.map((m) => {
                  const activeCount = workloadByMechanic[m._id] || 0;
                  return (
                    <option key={m._id} value={m._id}>
                      {m.name} ({activeCount} active{" "}
                      {activeCount === 1 ? "job" : "jobs"})
                    </option>
                  );
                })}
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAssignModal(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={assigning}>
                {assigning ? "Assigning..." : "Confirm Assignment"}
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </DashboardLayout>
  );
}
