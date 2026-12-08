import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { CalendarCheck, Eye, Plus, XCircle } from "lucide-react";
import { toast } from "sonner";
import {
  cancelMyBooking,
  createBooking,
  getBookings,
} from "@/api/bookingApi";
import { getMyVehicles } from "@/api/vehicleApi";
import { getServices } from "@/api/serviceApi";
import { getErrorMessage } from "@/api/axiosClient";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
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
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { formatDate, formatDateTime } from "@/lib/utils";

const SERVICE_TYPES = [
  "General Service",
  "Oil Change",
  "Brake Inspection & Repair",
  "Engine Diagnostics",
  "Tyre & Alignment",
  "AC & Electrical",
  "Battery & EV Check",
  "Other / Custom Service",
];

const TIME_SLOTS = [
  { value: "09:00", label: "09:00 AM" },
  { value: "10:00", label: "10:00 AM" },
  { value: "11:00", label: "11:00 AM" },
  { value: "12:00", label: "12:00 PM" },
  { value: "14:00", label: "02:00 PM" },
  { value: "15:00", label: "03:00 PM" },
  { value: "16:00", label: "04:00 PM" },
  { value: "17:00", label: "05:00 PM" },
];

const PAGE_SIZE = 8;

export function BookingsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [bookings, setBookings] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [catalogServices, setCatalogServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [reviewStep, setReviewStep] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    vehicle: "",
    serviceType: SERVICE_TYPES[0],
    customService: "",
    date: "",
    time: "10:00",
    problemDescription: "",
  });

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const todayStr = new Date().toISOString().split("T")[0];

  const loadData = async () => {
    try {
      const [bRes, vRes, sRes] = await Promise.all([
        getBookings(),
        getMyVehicles(),
        getServices().catch(() => ({ services: [] })),
      ]);
      setBookings(bRes.bookings || []);
      const vList = vRes.vehicles || [];
      setVehicles(vList);
      const sList = sRes.services || [];
      setCatalogServices(sList);

      const aiDraft = location.state?.aiDraft;
      const paramVehicle = searchParams.get("vehicle");
      const paramService = searchParams.get("service");

      if (aiDraft && vList.length > 0) {
        const matchedVeh = vList.find((v) => v._id === aiDraft.vehicle);
        const inCatalog =
          sList.some((s) => s.name === aiDraft.serviceType) ||
          SERVICE_TYPES.includes(aiDraft.serviceType);
        setForm((prev) => ({
          ...prev,
          vehicle: matchedVeh?._id || vList[0]._id,
          serviceType: inCatalog
            ? aiDraft.serviceType
            : "Other / Custom Service",
          customService: inCatalog ? "" : aiDraft.serviceType || "",
          problemDescription: aiDraft.suggestedBookingNotes || aiDraft.reportedProblem || "",
        }));
        setReviewStep(false);
        setModalOpen(true);
        navigate(location.pathname, { replace: true, state: null });
      } else if (vList.length > 0) {
        const matchedVehicle = vList.find((v) => v._id === paramVehicle);
        const validService =
          sList.some((s) => s.name === paramService) ||
          SERVICE_TYPES.includes(paramService);
        setForm((prev) => ({
          ...prev,
          vehicle: matchedVehicle?._id || prev.vehicle || vList[0]._id,
          serviceType:
            paramService && validService
              ? paramService
              : prev.serviceType || sList[0]?.name || SERVICE_TYPES[0],
        }));
        if (paramVehicle || paramService) {
          setModalOpen(true);
          setSearchParams({}, { replace: true });
        }
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to load bookings"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = bookings.filter((b) => {
      const matchStatus = statusFilter === "all" || b.status === statusFilter;
      const vehicleText = b.vehicle
        ? `${b.vehicle.make} ${b.vehicle.model} ${b.vehicle.registrationNumber}`
        : "";
      const matchSearch =
        !q ||
        `${b.serviceType} ${vehicleText} ${b.problemDescription || ""}`
          .toLowerCase()
          .includes(q);
      return matchStatus && matchSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [bookings, search, statusFilter, sortBy]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const selectedVehicleObj = vehicles.find((v) => v._id === form.vehicle);
  const resolvedServiceType =
    form.serviceType === "Other / Custom Service"
      ? form.customService.trim()
      : form.serviceType;
  const combinedDateTime =
    form.date && form.time ? `${form.date}T${form.time}:00` : "";

  const handleReviewNext = (e) => {
    e.preventDefault();
    if (!form.vehicle || !form.date || !form.time) {
      toast.error("Please select a vehicle, date, and time slot");
      return;
    }
    if (
      form.serviceType === "Other / Custom Service" &&
      !form.customService.trim()
    ) {
      toast.error("Please enter the custom service you need");
      return;
    }
    setReviewStep(true);
  };

  const handleCreate = async () => {
    setSaving(true);
    try {
      await createBooking({
        vehicle: form.vehicle,
        serviceType: resolvedServiceType,
        bookingDate: new Date(combinedDateTime).toISOString(),
        problemDescription: form.problemDescription.trim(),
      });
      toast.success("Booking request submitted");
      setModalOpen(false);
      setReviewStep(false);
      setForm((prev) => ({
        ...prev,
        customService: "",
        date: "",
        problemDescription: "",
      }));
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to create booking"));
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await cancelMyBooking(cancelTarget._id);
      toast.success("Booking cancelled");
      setCancelTarget(null);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to cancel booking"));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <DashboardLayout
      title="Bookings"
      subtitle="Schedule and track your vehicle service requests"
      actions={
        <Button
          size="sm"
          onClick={() => {
            if (vehicles.length === 0) {
              toast.error("Please add a vehicle in My Vehicles first");
              return;
            }
            setReviewStep(false);
            setModalOpen(true);
          }}
        >
          <Plus className="h-3.5 w-3.5" />
          New Booking
        </Button>
      }
    >
      <DataToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search service or vehicle..."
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
          description={
            bookings.length === 0
              ? "Submit your first vehicle service booking request."
              : "Try adjusting your search or status filter."
          }
          action={
            bookings.length === 0 &&
            vehicles.length > 0 && (
              <Button size="sm" onClick={() => setModalOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                Book Service
              </Button>
            )
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <Card className="hidden overflow-hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Service</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Mechanic</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((booking) => (
                  <TableRow key={booking._id}>
                    <TableCell>
                      <p className="font-medium">{booking.serviceType}</p>
                      {booking.problemDescription && (
                        <p className="max-w-xs truncate text-xs text-[#616161] dark:text-[#A1A1AA]">
                          {booking.problemDescription}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      {booking.vehicle ? (
                        <div>
                          <p className="text-sm">
                            {booking.vehicle.make} {booking.vehicle.model}
                          </p>
                          <p className="text-xs text-[#616161] dark:text-[#A1A1AA] tabular-nums">
                            {booking.vehicle.registrationNumber}
                          </p>
                        </div>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="tabular-nums text-xs text-[#4B5563] dark:text-[#D4D4D8]">
                      {formatDate(booking.bookingDate)}
                    </TableCell>
                    <TableCell className="text-xs text-[#4B5563] dark:text-[#D4D4D8]">
                      {booking.assignedMechanic?.name || "Unassigned"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={booking.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to={`/customer/bookings/${booking._id}`}
                          className="inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-xs font-medium text-[#4B5563] hover:bg-[#F1F2F4] hover:text-[#1A1A1A] dark:text-[#D4D4D8] dark:hover:bg-[#27272A] dark:hover:text-white"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </Link>
                        {booking.status === "pending" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setCancelTarget(booking)}
                            className="text-[#D72C0D] hover:bg-[#FEECEB] hover:text-[#B42318] dark:hover:bg-[#3B1212]"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {paginated.map((booking) => (
              <Card key={booking._id}>
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#1A1A1A] dark:text-white">
                        {booking.serviceType}
                      </p>
                      <p className="text-xs text-[#616161] dark:text-[#A1A1AA] tabular-nums">
                        {formatDate(booking.bookingDate)}
                      </p>
                    </div>
                    <StatusBadge status={booking.status} />
                  </div>
                  <p className="text-xs text-[#4B5563] dark:text-[#D4D4D8]">
                    {booking.vehicle
                      ? `${booking.vehicle.make} ${booking.vehicle.model} (${booking.vehicle.registrationNumber})`
                      : "Vehicle"}
                  </p>
                  <div className="flex items-center justify-end gap-2 border-t border-[#F1F2F4] pt-2.5 dark:border-[#2E2E32]">
                    {booking.status === "pending" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setCancelTarget(booking)}
                        className="text-[#D72C0D] hover:bg-[#FEECEB] dark:hover:bg-[#3B1212]"
                      >
                        Cancel
                      </Button>
                    )}
                    <Link
                      to={`/customer/bookings/${booking._id}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E1E3E5] bg-white px-3 text-xs font-medium text-[#1A1A1A] hover:bg-[#F6F6F7] dark:border-[#38383C] dark:bg-[#27272A] dark:text-white dark:hover:bg-[#323236]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Details
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-[#616161] dark:text-[#A1A1AA]">
              <span>
                Page {page} of {totalPages} ({filtered.length} bookings)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* 2-Step Create Booking Dialog */}
      <Dialog
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setReviewStep(false);
        }}
        title={reviewStep ? "Review Booking Request" : "Book a Service"}
        description={
          reviewStep
            ? "Confirm your service details before submitting."
            : "Select your vehicle, service type, and preferred slot."
        }
      >
        {!reviewStep ? (
          <form onSubmit={handleReviewNext} className="space-y-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="vehicle">Vehicle</Label>
              <Select
                id="vehicle"
                value={form.vehicle}
                onChange={(e) => setForm({ ...form, vehicle: e.target.value })}
                required
              >
                {vehicles.map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.make} {v.model} ({v.registrationNumber})
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="serviceType">Service Type</Label>
              <Select
                id="serviceType"
                value={form.serviceType}
                onChange={(e) =>
                  setForm({ ...form, serviceType: e.target.value })
                }
              >
                {catalogServices.length > 0 ? (
                  <>
                    {Object.entries(
                      catalogServices.reduce((acc, item) => {
                        if (!acc[item.category]) acc[item.category] = [];
                        acc[item.category].push(item);
                        return acc;
                      }, {})
                    ).map(([cat, items]) => (
                      <optgroup key={cat} label={cat}>
                        {items.map((item) => (
                          <option key={item._id} value={item.name}>
                            {item.name}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                    <option value="Other / Custom Service">
                      Other / Custom Service
                    </option>
                  </>
                ) : (
                  SERVICE_TYPES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))
                )}
              </Select>
            </div>

            {form.serviceType === "Other / Custom Service" && (
              <div className="space-y-1.5">
                <Label htmlFor="customService">
                  Specify Service Needed
                </Label>
                <Input
                  id="customService"
                  placeholder="e.g. Clutch replacement, AC cooling check..."
                  value={form.customService}
                  onChange={(e) =>
                    setForm({ ...form, customService: e.target.value })
                  }
                  required
                />
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="min-w-0 space-y-1.5">
                <Label htmlFor="bookingDate">Preferred Date</Label>
                <Input
                  id="bookingDate"
                  type="date"
                  min={todayStr}
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="min-w-0 max-w-full appearance-none"
                  required
                />
              </div>
              <div className="min-w-0 space-y-1.5">
                <Label htmlFor="bookingTime">Time Slot</Label>
                <Select
                  id="bookingTime"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  required
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot.value} value={slot.value}>
                      {slot.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">
                Problem Description / Symptoms (optional)
              </Label>
              <Textarea
                id="notes"
                placeholder="Describe any unusual noise, warning lights, or specific issues..."
                value={form.problemDescription}
                onChange={(e) =>
                  setForm({ ...form, problemDescription: e.target.value })
                }
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Review Request</Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2.5 rounded-lg border border-[#E1E3E5] bg-[#FAFAFA] p-4 text-xs dark:border-[#2E2E32] dark:bg-[#141417]">
              <div>
                <p className="text-[#616161] dark:text-[#A1A1AA]">Vehicle</p>
                <p className="font-semibold text-[#1A1A1A] dark:text-white">
                  {selectedVehicleObj
                    ? `${selectedVehicleObj.make} ${selectedVehicleObj.model} (${selectedVehicleObj.registrationNumber})`
                    : "—"}
                </p>
              </div>
              <div>
                <p className="text-[#616161] dark:text-[#A1A1AA]">
                  Service Type
                </p>
                <p className="font-semibold text-[#1A1A1A] dark:text-white">
                  {resolvedServiceType}
                </p>
              </div>
              <div>
                <p className="text-[#616161] dark:text-[#A1A1AA]">
                  Preferred Date & Time
                </p>
                <p className="font-semibold text-[#1A1A1A] dark:text-white tabular-nums">
                  {formatDateTime(combinedDateTime)}
                </p>
              </div>
              {form.problemDescription && (
                <div>
                  <p className="text-[#616161] dark:text-[#A1A1AA]">
                    Problem Description
                  </p>
                  <p className="text-[#1A1A1A] dark:text-white">
                    {form.problemDescription}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setReviewStep(false)}
                disabled={saving}
              >
                Back
              </Button>
              <Button type="button" onClick={handleCreate} disabled={saving}>
                {saving ? "Submitting..." : "Submit Booking"}
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        loading={cancelling}
        title="Cancel Booking"
        description={
          cancelTarget
            ? `Are you sure you want to cancel your ${cancelTarget.serviceType} request?`
            : ""
        }
        confirmLabel="Cancel Booking"
      />
    </DashboardLayout>
  );
}
