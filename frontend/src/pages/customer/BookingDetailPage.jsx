import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Car, UserCheck, Wrench } from "lucide-react";
import { toast } from "sonner";
import { cancelMyBooking, getBookingById } from "@/api/bookingApi";
import { getErrorMessage } from "@/api/axiosClient";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { BookingTimeline } from "@/components/shared/BookingTimeline";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { formatDateTime } from "@/lib/utils";

export function BookingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const loadBooking = async () => {
    try {
      const res = await getBookingById(id);
      setBooking(res.booking);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to load booking"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooking();
  }, [id]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await cancelMyBooking(booking._id);
      toast.success("Booking cancelled");
      setConfirmOpen(false);
      await loadBooking();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to cancel booking"));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <DashboardLayout
      title={booking ? booking.serviceType : "Booking Details"}
      subtitle={
        booking ? `Scheduled for ${formatDateTime(booking.bookingDate)}` : ""
      }
      actions={
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate("/customer/bookings")}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Bookings
        </Button>
      }
    >
      {loading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : !booking ? (
        <Card>
          <CardContent className="p-6 text-sm text-[#616161] dark:text-[#A1A1AA]">
            Booking not found.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between border-b border-[#F1F2F4] dark:border-[#2E2E32]">
              <CardTitle>Service Progress</CardTitle>
              <StatusBadge status={booking.status} />
            </CardHeader>
            <CardContent className="space-y-4 p-5">
              <BookingTimeline status={booking.status} />
              {booking.status === "pending" && (
                <div className="flex justify-end pt-2">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setConfirmOpen(true)}
                  >
                    Cancel Booking
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader className="border-b border-[#F1F2F4] dark:border-[#2E2E32]">
                <CardTitle className="flex items-center gap-2">
                  <Car className="h-4 w-4 text-[#616161] dark:text-[#A1A1AA]" />
                  Vehicle Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 p-5 text-sm">
                <p className="font-semibold">
                  {booking.vehicle?.make} {booking.vehicle?.model} (
                  {booking.vehicle?.year})
                </p>
                <p className="text-xs text-[#616161] dark:text-[#A1A1AA] tabular-nums">
                  Registration: {booking.vehicle?.registrationNumber}
                </p>
                <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">
                  Fuel Type: {booking.vehicle?.fuelType}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b border-[#F1F2F4] dark:border-[#2E2E32]">
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-[#616161] dark:text-[#A1A1AA]" />
                  Assigned Mechanic & Notes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 p-5 text-sm">
                <div className="flex items-center gap-2">
                  <Wrench className="h-3.5 w-3.5 text-[#008060]" />
                  <span className="font-medium">
                    {booking.assignedMechanic
                      ? booking.assignedMechanic.name
                      : "Pending assignment"}
                  </span>
                </div>
                {booking.assignedMechanic?.phone && (
                  <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">
                    Phone: {booking.assignedMechanic.phone}
                  </p>
                )}
                <div className="border-t border-[#F1F2F4] dark:border-[#2E2E32] pt-2">
                  <p className="text-xs font-medium text-[#616161] dark:text-[#A1A1AA]">
                    Problem Description
                  </p>
                  <p className="mt-1 text-xs text-[#1A1A1A] dark:text-white">
                    {booking.problemDescription ||
                      "No additional notes provided."}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {Array.isArray(booking.customerNotifications) &&
            booking.customerNotifications.length > 0 && (
              <Card>
                <CardHeader className="border-b border-[#F1F2F4] dark:border-[#2E2E32]">
                  <CardTitle>Workshop Messages</CardTitle>
                </CardHeader>
                <CardContent className="divide-y divide-[#F1F2F4] p-5 dark:divide-[#2E2E32]">
                  {[...booking.customerNotifications]
                    .reverse()
                    .map((n, idx) => (
                      <div
                        key={n._id || idx}
                        className="flex flex-col gap-1 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="text-sm font-medium text-[#1A1A1A] dark:text-white">
                            {n.message}
                          </p>
                          <p className="text-xs text-[#616161] dark:text-[#A1A1AA] capitalize">
                            Sent by {n.sentByRole}
                          </p>
                        </div>
                        <span className="text-xs text-[#616161] dark:text-[#A1A1AA] tabular-nums">
                          {formatDateTime(n.sentAt)}
                        </span>
                      </div>
                    ))}
                </CardContent>
              </Card>
            )}
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleCancel}
        loading={cancelling}
        title="Cancel Booking"
        description="Are you sure you want to cancel this pending booking?"
        confirmLabel="Cancel Booking"
      />
    </DashboardLayout>
  );
}
