import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  CalendarCheck,
  Car,
  CarFront,
  ClipboardList,
  Home,
  Layers,
  LogOut,
  Menu,
  Moon,
  Sparkles,
  Sun,
  User,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { ServiceChatWidget } from "@/components/shared/ServiceChatWidget";
import { cn } from "@/lib/utils";

const NAV_BY_ROLE = {
  customer: [
    { to: "/customer", label: "Home", icon: Home, end: true },
    { to: "/customer/garage", label: "My Vehicles", icon: Car },
    { to: "/customer/bookings", label: "Bookings", icon: CalendarCheck },
    { to: "/customer/advisor", label: "AI Advisor", icon: Sparkles },
    { to: "/customer/profile", label: "Profile", icon: User },
  ],
  admin: [
    { to: "/admin", label: "Home", icon: Home, end: true },
    { to: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
    { to: "/admin/services", label: "Services", icon: Layers },
    { to: "/admin/staff", label: "Staff", icon: Users },
    { to: "/admin/assistant", label: "AI Assistant", icon: Sparkles },
    { to: "/admin/profile", label: "Profile", icon: User },
  ],
  receptionist: [
    { to: "/receptionist", label: "Home", icon: Home, end: true },
    { to: "/receptionist/bookings", label: "Bookings", icon: CalendarCheck },
    { to: "/receptionist/profile", label: "Profile", icon: User },
  ],
  mechanic: [
    { to: "/mechanic", label: "Home", icon: Home, end: true },
    { to: "/mechanic/jobs", label: "Assigned Jobs", icon: ClipboardList },
    { to: "/mechanic/profile", label: "Profile", icon: User },
  ],
};

export function DashboardLayout({ title, subtitle, actions, children }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = NAV_BY_ROLE[user?.role] || NAV_BY_ROLE.customer;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#1A1A1A] text-[#E3E3E3]">
      <div className="flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#008060] text-white">
            <CarFront className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-white">
            MyGarage
          </span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-md p-1 text-[#A1A1AA] hover:bg-[#2C2C2E] hover:text-white lg:hidden cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="px-3 pb-3">
        <div className="flex items-center justify-between rounded-lg border border-[#2E2E32] bg-[#242427] px-3 py-1.5 text-xs">
          <span className="font-medium text-[#D4D4D8] capitalize">
            {user?.role} Portal
          </span>
          <span className="h-2 w-2 rounded-full bg-[#008060]" />
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 px-2.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors",
                  isActive
                    ? "bg-[#303033] text-white"
                    : "text-[#B5B5B8] hover:bg-[#262629] hover:text-white"
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-[#2E2E32] p-3">
        <div className="mb-2 flex items-center gap-2.5 rounded-lg bg-[#242427] px-2.5 py-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#008060]/20 text-xs font-semibold text-[#36D399]">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-white">
              {user?.name || "User"}
            </p>
            <p className="truncate text-[11px] text-[#9CA3AF]">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#B5B5B8] transition-colors hover:bg-[#2A2A2D] hover:text-white cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#1A1A1A]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw]">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content Canvas */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#F6F6F7] dark:bg-[#111113] lg:mt-2 lg:rounded-tl-2xl">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E1E3E5] bg-white px-4 py-3 dark:border-[#2E2E32] dark:bg-[#1B1B1E] sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg p-1.5 text-[#4B5563] hover:bg-[#F1F2F4] dark:text-[#A1A1AA] dark:hover:bg-[#27272A] lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold tracking-tight text-[#1A1A1A] dark:text-white sm:text-lg">
                {title}
              </h1>
              {subtitle && (
                <p className="truncate text-xs text-[#616161] dark:text-[#A1A1AA]">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {actions && (
              <div className="flex flex-wrap items-center gap-2">{actions}</div>
            )}

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E1E3E5] bg-white text-[#4B5563] transition-colors hover:bg-[#F6F6F7] hover:text-[#1A1A1A] dark:border-[#38383C] dark:bg-[#1B1B1E] dark:text-[#A1A1AA] dark:hover:bg-[#27272A] dark:hover:text-white cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-6xl space-y-6">{children}</div>
        </main>
        <ServiceChatWidget />
      </div>
    </div>
  );
}
