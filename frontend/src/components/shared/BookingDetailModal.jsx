import { Car, Calendar, User, Wrench } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { BookingTimeline } from "@/components/shared/BookingTimeline";
import { formatDateTime } from "@/lib/utils";

export function BookingDetailModal({ booking, open, onClose, footer }) {
  if (!booking) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={booking.serviceType}
      description={`Booking ID: ${booking._id}`}
      className="max-w-lg"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs text-[#616161] dark:text-[#A1A1AA]">
            <Calendar className="h-3.5 w-3.5" />
            <span className="tabular-nums">
              {formatDateTime(booking.bookingDate)}
            </span>
          </span>
          <StatusBadge status={booking.status} />
        </div>

        <div className="rounded-lg border border-[#E1E3E5] bg-[#FAFAFA] p-3.5 dark:border-[#2E2E32] dark:bg-[#141417]">
          <BookingTimeline status={booking.status} />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#F1F2F4] p-3 text-xs dark:border-[#2E2E32]">
            <p className="flex items-center gap-1.5 font-medium text-[#616161] dark:text-[#A1A1AA]">
              <Car className="h-3.5 w-3.5" />
              Vehicle
            </p>
            <p className="mt-1 text-sm font-semibold text-[#1A1A1A] dark:text-white">
              {booking.vehicle?.make} {booking.vehicle?.model} (
              {booking.vehicle?.year})
            </p>
            <p className="text-[#616161] dark:text-[#A1A1AA] tabular-nums">
              {booking.vehicle?.registrationNumber} • {booking.vehicle?.fuelType}
            </p>
          </div>

          <div className="rounded-lg border border-[#F1F2F4] p-3 text-xs dark:border-[#2E2E32]">
            <p className="flex items-center gap-1.5 font-medium text-[#616161] dark:text-[#A1A1AA]">
              <User className="h-3.5 w-3.5" />
              Customer
            </p>
            <p className="mt-1 text-sm font-semibold text-[#1A1A1A] dark:text-white">
              {booking.customer?.name || "—"}
            </p>
            <p className="truncate text-[#616161] dark:text-[#A1A1AA]">
              {booking.customer?.phone || booking.customer?.email || "—"}
            </p>
          </div>
        </div>

        <div className="space-y-2 rounded-lg border border-[#F1F2F4] p-3 text-xs dark:border-[#2E2E32]">
          <div className="flex items-center gap-1.5 text-[#616161] dark:text-[#A1A1AA]">
            <Wrench className="h-3.5 w-3.5 text-[#008060]" />
            <span>Assigned Mechanic:</span>
            <span className="font-medium text-[#1A1A1A] dark:text-white">
              {booking.assignedMechanic?.name || "Unassigned"}
            </span>
          </div>
          <div className="border-t border-[#F1F2F4] pt-2 dark:border-[#2E2E32]">
            <p className="font-medium text-[#616161] dark:text-[#A1A1AA]">
              Problem Description
            </p>
            <p className="mt-0.5 text-[#1A1A1A] dark:text-[#F4F4F5]">
              {booking.problemDescription || "No additional notes provided."}
            </p>
          </div>
        </div>

        {footer && (
          <div className="flex flex-wrap justify-end gap-2 border-t border-[#E1E3E5] pt-3 dark:border-[#2E2E32]">
            {footer}
          </div>
        )}
      </div>
    </Dialog>
  );
}
