export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D1D5DB] bg-[#FAFAFA] px-6 py-12 text-center dark:border-[#38383C] dark:bg-[#141417]">
      {Icon && (
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#E1E3E5] bg-white text-[#616161] shadow-2xs dark:border-[#38383C] dark:bg-[#1B1B1E] dark:text-[#A1A1AA]">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-[#1A1A1A] dark:text-white">
        {title}
      </h3>
      {description && (
        <p className="mt-1 max-w-sm text-xs text-[#616161] dark:text-[#A1A1AA]">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
