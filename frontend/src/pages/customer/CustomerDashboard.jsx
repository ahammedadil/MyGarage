import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CalendarCheck,
  Car,
  CheckCircle2,
  Clock,
  Fuel,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { getMyVehicles } from "@/api/vehicleApi";
import { getBookings } from "@/api/bookingApi";
import { getErrorMessage } from "@/api/axiosClient";
import { useAuth } from "@/context/AuthContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatDate } from "@/lib/utils";

export function CustomerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [vRes, bRes] = await Promise.all([
          getMyVehicles(),
          getBookings(),
        ]);
        if (active) {
          setVehicles(vRes.vehicles || []);
          setBookings(bRes.bookings || []);
        }
      } catch (err) {
        toast.error(getErrorMessage(err, "Failed to load dashboard"));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const upcomingBookings = bookings.filter((b) =>
    ["pending", "confirmed", "in-progress"].includes(b.status)
  );
  const completedBookings = bookings.filter((b) => b.status === "completed");

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.name?.split(" ")[0] || "Customer"}`}
      subtitle="Overview of your garage and service appointments"
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/customer/garage")}
          >
            Add Vehicle
          </Button>
          <Button size="sm" onClick={() => navigate("/customer/bookings")}>
            <Plus className="h-3.5 w-3.5" />
            Book Service
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="My Vehicles"
          value={vehicles.length}
          icon={Car}
          loading={loading}
          to="/customer/garage"
        />
        <StatCard
          label="Upcoming Appointments"
          value={upcomingBookings.length}
          icon={Clock}
          loading={loading}
          to="/customer/bookings"
        />
        <StatCard
          label="Completed Services"
          value={completedBookings.length}
          icon={CheckCircle2}
          loading={loading}
          to="/customer/bookings"
        />
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-12">
        {/* Upcoming / Recent Bookings */}
        <Card className="overflow-hidden lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#F1F2F4] p-4 sm:p-5 sm:pb-3 dark:border-[#2E2E32]">
            <CardTitle>
              {upcomingBookings.length > 0
                ? "Upcoming Appointments"
                : "Recent Bookings"}
            </CardTitle>
            <Link
              to="/customer/bookings"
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
              <EmptyState
                icon={CalendarCheck}
                title="No service bookings yet"
                description="Add a vehicle and submit your first booking request."
                action={
                  <Button
                    size="sm"
                    onClick={() => navigate("/customer/bookings")}
                  >
                    Book a Service
                  </Button>
                }
              />
            ) : (
              <div className="divide-y divide-[#F1F2F4] dark:divide-[#2E2E32]">
                {(upcomingBookings.length > 0 ? upcomingBookings : bookings)
                  .slice(0, 5)
                  .map((booking) => (
                    <Link
                      key={booking._id}
                      to={`/customer/bookings/${booking._id}`}
                      className="flex items-center justify-between gap-3 py-3 transition-opacity hover:opacity-85"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[#1A1A1A] dark:text-white">
                          {booking.serviceType}
                        </p>
                        <p className="truncate text-xs text-[#616161] dark:text-[#A1A1AA]">
                          {booking.vehicle
                            ? `${booking.vehicle.make} ${booking.vehicle.model} (${booking.vehicle.registrationNumber})`
                            : "Vehicle"}{" "}
                          •{" "}
                          <span className="tabular-nums">
                            {formatDate(booking.bookingDate)}
                          </span>
                        </p>
                      </div>
                      <div className="shrink-0">
                        <StatusBadge status={booking.status} />
                      </div>
                    </Link>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Compact Vehicle Preview */}
        <Card className="overflow-hidden lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#F1F2F4] p-4 sm:p-5 sm:pb-3 dark:border-[#2E2E32]">
            <CardTitle>Garage Preview</CardTitle>
            <Link
              to="/customer/garage"
              className="shrink-0 text-xs font-medium text-[#008060] hover:underline"
            >
              Manage
            </Link>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : vehicles.length === 0 ? (
              <EmptyState
                icon={Car}
                title="No vehicles in your garage"
                description="Save your vehicle details for faster booking."
                action={
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate("/customer/garage")}
                  >
                    Add Vehicle
                  </Button>
                }
              />
            ) : (
              <div className="space-y-2.5">
                {vehicles.slice(0, 4).map((v) => (
                  <div
                    key={v._id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#F1F2F4] bg-[#FAFAFA] px-3.5 py-2.5 dark:border-[#2E2E32] dark:bg-[#141417]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#1A1A1A] dark:text-white">
                        {v.make} {v.model}{" "}
                        <span className="text-xs font-normal text-[#616161] dark:text-[#A1A1AA] tabular-nums">
                          ({v.year})
                        </span>
                      </p>
                      <p className="flex items-center gap-1.5 truncate text-xs text-[#616161] dark:text-[#A1A1AA] tabular-nums">
                        <span>{v.registrationNumber}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Fuel className="h-3 w-3" />
                          {v.fuelType}
                        </span>
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="shrink-0"
                      onClick={() =>
                        navigate(`/customer/bookings?vehicle=${v._id}`)
                      }
                    >
                      Book
                    </Button>
                  </div>
                ))}
                {vehicles.length > 4 && (
                  <Badge variant="outline" className="w-full justify-center py-1">
                    +{vehicles.length - 4} more vehicles in garage
                  </Badge>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
