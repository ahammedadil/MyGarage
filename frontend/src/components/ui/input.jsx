import { cn } from "@/lib/utils";

export function Input({ className, type = "text", ...props }) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-9 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-1.5 text-base md:text-sm text-[#1A1A1A] placeholder:text-[#8C9196] transition-colors focus:border-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#1A1A1A]/10 disabled:cursor-not-allowed disabled:bg-[#F6F6F7] disabled:opacity-60 dark:border-[#38383C] dark:bg-[#141417] dark:text-[#F4F4F5] dark:focus:border-[#008060] dark:focus:ring-[#008060]/20",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }) {
  return (
    <textarea
      className={cn(
        "flex min-h-[84px] w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-base md:text-sm text-[#1A1A1A] placeholder:text-[#8C9196] transition-colors focus:border-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#1A1A1A]/10 disabled:cursor-not-allowed disabled:bg-[#F6F6F7] disabled:opacity-60 dark:border-[#38383C] dark:bg-[#141417] dark:text-[#F4F4F5] dark:focus:border-[#008060] dark:focus:ring-[#008060]/20",
        className
      )}
      {...props}
    />
  );
}
