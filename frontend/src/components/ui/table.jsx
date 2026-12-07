import { cn } from "@/lib/utils";

export function Table({ className, ...props }) {
  return (
    <div className="w-full overflow-x-auto">
      <table
        className={cn("w-full caption-bottom text-sm text-left", className)}
        {...props}
      />
    </div>
  );
}

export function TableHeader({ className, ...props }) {
  return (
    <thead
      className={cn(
        "border-b border-[#E1E3E5] bg-[#F9FAFB] dark:border-[#2E2E32] dark:bg-[#222226]",
        className
      )}
      {...props}
    />
  );
}

export function TableBody({ className, ...props }) {
  return (
    <tbody
      className={cn(
        "divide-y divide-[#E1E3E5] bg-white dark:divide-[#2E2E32] dark:bg-[#1B1B1E]",
        className
      )}
      {...props}
    />
  );
}

export function TableRow({ className, ...props }) {
  return (
    <tr
      className={cn(
        "transition-colors hover:bg-[#F9FAFB]/80 dark:hover:bg-[#242429]",
        className
      )}
      {...props}
    />
  );
}

export function TableHead({ className, ...props }) {
  return (
    <th
      className={cn(
        "h-10 px-4 text-xs font-medium text-[#616161] dark:text-[#A1A1AA] whitespace-nowrap",
        className
      )}
      {...props}
    />
  );
}

export function TableCell({ className, ...props }) {
  return (
    <td
      className={cn(
        "px-4 py-3 text-sm text-[#1A1A1A] dark:text-[#F4F4F5] align-middle",
        className
      )}
      {...props}
    />
  );
}
