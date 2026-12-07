import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Dialog({ open, onClose, title, description, children, className }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    if (open) {
      document.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "relative z-10 w-full max-w-md rounded-xl border border-[#E1E3E5] bg-white shadow-xl dark:border-[#2E2E32] dark:bg-[#1B1B1E] dark:text-[#F4F4F5]",
          className
        )}
      >
        <div className="flex items-start justify-between border-b border-[#E1E3E5] px-5 py-4 dark:border-[#2E2E32]">
          <div>
            <h2 className="text-base font-semibold text-[#1A1A1A] dark:text-white">
              {title}
            </h2>
            {description && (
              <p className="mt-0.5 text-xs text-[#616161] dark:text-[#A1A1AA]">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[#616161] hover:bg-[#F1F2F4] hover:text-[#1A1A1A] dark:text-[#A1A1AA] dark:hover:bg-[#2C2C30] dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
