import { Check, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { key: "pending", label: "Requested" },
  { key: "confirmed", label: "Confirmed" },
  { key: "in-progress", label: "Service Started" },
  { key: "completed", label: "Ready for Pickup" },
];

export function BookingTimeline({ status }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-2.5 rounded-lg border border-[#FECDCA] bg-[#FEECEB] px-3.5 py-2.5 text-xs font-medium text-[#B42318] dark:border-[#7F1D1D] dark:bg-[#3B1212] dark:text-[#FCA5A5]">
        <XCircle className="h-4 w-4 shrink-0" />
        This booking was cancelled.
      </div>
    );
  }

  const currentIdx = STEPS.findIndex((s) => s.key === status);

  return (
    <div className="grid grid-cols-4 gap-2">
      {STEPS.map((step, idx) => {
        const done = idx < currentIdx || status === "completed";
        const active = idx === currentIdx && status !== "completed";

        return (
          <div key={step.key} className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5">
              <div
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold transition-colors",
                  done
                    ? "border-[#008060] bg-[#008060] text-white"
                    : active
                    ? "border-[#1A1A1A] bg-[#1A1A1A] text-white dark:border-white dark:bg-white dark:text-[#1A1A1A]"
                    : "border-[#D1D5DB] bg-white text-[#8C9196] dark:border-[#38383C] dark:bg-[#1B1B1E] dark:text-[#71717A]"
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </div>
              <div
                className={cn(
                  "h-0.5 flex-1 rounded-full",
                  idx === STEPS.length - 1
                    ? "hidden"
                    : done
                    ? "bg-[#008060]"
                    : "bg-[#E1E3E5] dark:bg-[#2E2E32]"
                )}
              />
            </div>
            <span
              className={cn(
                "text-xs font-medium leading-tight",
                done || active
                  ? "text-[#1A1A1A] dark:text-white"
                  : "text-[#8C9196] dark:text-[#71717A]"
              )}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
