import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarCheck, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";
import { getBookings } from "@/api/bookingApi";
import { getErrorMessage } from "@/api/axiosClient";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/utils";

export function ReceptionistDashboard() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await getBookings();
        if (active) setBookings(res.bookings || []);
      } catch (err) {
        toast.error(getErrorMessage(err, "Failed to load bookings"));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const pending = bookings.filter((b) => b.status === "pending");
  const confirmed = bookings.filter((b) => b.status === "confirmed");

  return (
    <DashboardLayout
      title="Front Desk Overview"
      subtitle="Confirm customer appointments and coordinate workshop intake"
      actions={
        <Button size="sm" onClick={() => navigate("/receptionist/bookings")}>
          Manage Bookings
        </Button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total Bookings", value: bookings.length, icon: CalendarCheck },
          { label: "Awaiting Confirmation", value: pending.length, icon: Clock },
          { label: "Confirmed", value: confirmed.length, icon: CheckCircle2 },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-[#616161] dark:text-[#A1A1AA]">
                    {stat.label}
                  </p>
                  {loading ? (
                    <Skeleton className="mt-2 h-7 w-12" />
                  ) : (
                    <p className="mt-1 text-2xl font-bold tabular-nums">
                      {stat.value}
                    </p>
                  )}
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E1E3E5] dark:border-[#2E2E32] bg-[#F6F6F7] dark:bg-[#27272A]">
                  <Icon className="h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="border-b border-[#F1F2F4] p-4 sm:p-5 sm:pb-3 dark:border-[#2E2E32]">
          <CardTitle>Pending Confirmations</CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-5">
          {loading ? (
            <Skeleton className="h-24 w-full" />
          ) : pending.length === 0 ? (
            <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">
              All bookings have been reviewed.
            </p>
          ) : (
            <div className="divide-y divide-[#F1F2F4] dark:divide-[#2E2E32]">
              {pending.slice(0, 6).map((b) => (
                <div
                  key={b._id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#1A1A1A] dark:text-white">
                      {b.serviceType} — {b.customer?.name}
                    </p>
                    <p className="truncate text-xs text-[#616161] dark:text-[#A1A1AA]">
                      {b.vehicle?.make} {b.vehicle?.model} (
                      {b.vehicle?.registrationNumber}) •{" "}
                      <span className="tabular-nums">
                        {formatDate(b.bookingDate)}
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
    </DashboardLayout>
  );
}
