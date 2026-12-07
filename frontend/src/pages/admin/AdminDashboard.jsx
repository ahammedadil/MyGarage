import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CalendarCheck,
  Clock,
  Users,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { getBookings } from "@/api/bookingApi";
import { getAllStaff } from "@/api/userApi";
import { getErrorMessage } from "@/api/axiosClient";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/utils";

const STATUS_KEYS = [
  { key: "pending", label: "Pending", color: "bg-[#D97706]" },
  { key: "confirmed", label: "Confirmed", color: "bg-[#005BD3]" },
  { key: "in-progress", label: "In Progress", color: "bg-[#6D28D9]" },
  { key: "completed", label: "Completed", color: "bg-[#008060]" },
  { key: "cancelled", label: "Cancelled", color: "bg-[#D72C0D]" },
];

export function AdminDashboard() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [bRes, sRes] = await Promise.all([getBookings(), getAllStaff()]);
        if (active) {
          setBookings(bRes.bookings || []);
          setStaff(sRes.staff || []);
        }
      } catch (err) {
        toast.error(getErrorMessage(err, "Failed to load admin overview"));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const inProgressCount = bookings.filter(
    (b) => b.status === "in-progress"
  ).length;
  const activeStaffCount = staff.filter((s) => s.isActive).length;

  const needsAttention = bookings.filter(
    (b) =>
      b.status === "pending" ||
      (!b.assignedMechanic &&
        !["completed", "cancelled"].includes(b.status))
  );

  return (
    <DashboardLayout
      title="Workshop Overview"
      subtitle="Monitor bookings, mechanic assignments, and staff operations"
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/admin/staff")}
          >
            Manage Staff
          </Button>
          <Button size="sm" onClick={() => navigate("/admin/bookings")}>
            Manage Bookings
          </Button>
        </div>
      }
    >
      {/* Clickable KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Bookings"
          value={bookings.length}
          icon={CalendarCheck}
          loading={loading}
          to="/admin/bookings"
        />
        <StatCard
          label="Pending Review"
          value={pendingCount}
          icon={Clock}
          loading={loading}
          to="/admin/bookings?status=pending"
        />
        <StatCard
          label="In Progress"
          value={inProgressCount}
          icon={Wrench}
          loading={loading}
          to="/admin/bookings?status=in-progress"
        />
        <StatCard
          label="Active Staff"
          value={activeStaffCount}
          icon={Users}
          loading={loading}
          to="/admin/staff"
        />
      </div>

      {/* Compact Booking Status Overview */}
      {!loading && bookings.length > 0 && (
        <Card>
          <CardHeader className="border-b border-[#F1F2F4] dark:border-[#2E2E32]">
            <CardTitle>Booking Status Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-5">
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#F1F2F4]">
              {STATUS_KEYS.map((s) => {
                const count = bookings.filter((b) => b.status === s.key).length;
                if (count === 0) return null;
                const pct = (count / bookings.length) * 100;
                return (
                  <div
                    key={s.key}
                    style={{ width: `${pct}%` }}
                    className={s.color}
                    title={`${s.label}: ${count}`}
                  />
                );
              })}
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
              {STATUS_KEYS.map((s) => {
                const count = bookings.filter((b) => b.status === s.key).length;
                return (
                  <Link
                    key={s.key}
                    to={`/admin/bookings?status=${s.key}`}
                    className="inline-flex items-center gap-1.5 text-[#4B5563] dark:text-[#D4D4D8] hover:text-[#1A1A1A] dark:text-white"
                  >
                    <span className={`h-2 w-2 rounded-full ${s.color}`} />
                    <span>{s.label}:</span>
                    <span className="font-semibold text-[#1A1A1A] dark:text-white tabular-nums">
                      {count}
                    </span>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-12">
        {/* Needs Attention */}
        <Card className="min-w-0 overflow-hidden lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#F1F2F4] dark:border-[#2E2E32] p-4 sm:p-5 sm:pb-3">
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-[#D97706]" />
              Needs Attention
            </CardTitle>
            <span className="shrink-0 text-xs font-semibold text-[#616161] dark:text-[#A1A1AA] tabular-nums">
              {needsAttention.length}
            </span>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            {loading ? (
              <Skeleton className="h-24 w-full" />
            ) : needsAttention.length === 0 ? (
              <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">
                All active bookings are confirmed and assigned.
              </p>
            ) : (
              <div className="divide-y divide-[#F1F2F4] dark:divide-[#2E2E32]">
                {needsAttention.slice(0, 5).map((b) => (
                  <div
                    key={b._id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#1A1A1A] dark:text-white">
                        {b.serviceType} • {b.customer?.name}
                      </p>
                      <p className="truncate text-[11px] text-[#616161] dark:text-[#A1A1AA]">
                        {!b.assignedMechanic ? "Unassigned mechanic" : "Pending review"}
                        {" • "}
                        <span className="tabular-nums">
                          {formatDate(b.bookingDate)}
                        </span>
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="shrink-0"
                      onClick={() => navigate("/admin/bookings")}
                    >
                      Review
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Bookings */}
        <Card className="min-w-0 overflow-hidden lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#F1F2F4] dark:border-[#2E2E32] p-4 sm:p-5 sm:pb-3">
            <CardTitle>Recent Workshop Bookings</CardTitle>
            <Link
              to="/admin/bookings"
              className="shrink-0 text-xs font-medium text-[#008060] hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : bookings.length === 0 ? (
              <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">
                No bookings recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-[#F1F2F4] dark:divide-[#2E2E32]">
                {bookings.slice(0, 5).map((b) => (
                  <div
                    key={b._id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#1A1A1A] dark:text-white">
                        {b.serviceType} —{" "}
                        <span className="text-[#616161] dark:text-[#A1A1AA]">
                          {b.customer?.name || "Customer"}
                        </span>
                      </p>
                      <p className="truncate text-xs text-[#616161] dark:text-[#A1A1AA]">
                        {b.vehicle
                          ? `${b.vehicle.make} ${b.vehicle.model} (${b.vehicle.registrationNumber})`
                          : "Vehicle"}{" "}
                        •{" "}
                        <span className="tabular-nums">
                          {formatDate(b.bookingDate)}
                        </span>{" "}
                        • Mechanic:{" "}
                        <span className="font-medium text-[#1A1A1A] dark:text-white">
                          {b.assignedMechanic?.name || "Unassigned"}
                        </span>
                      </p>
                    </div>
                    <div className="shrink-0">
                      <StatusBadge status={b.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
