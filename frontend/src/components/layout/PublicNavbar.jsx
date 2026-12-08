import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CarFront, Menu, Moon, Sun, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth, getRoleHomePath } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

export function PublicNavbar() {
  const { isAuthenticated, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E1E3E5] bg-white/95 backdrop-blur-xs dark:border-[#2E2E32] dark:bg-[#1B1B1E]/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1A1A1A] text-white dark:bg-[#008060]">
            <CarFront className="h-4 w-4 text-[#36D399] dark:text-white" />
          </div>
          <span className="text-base font-semibold tracking-tight text-[#1A1A1A] dark:text-white">
            MyGarage
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-[#4B5563] dark:text-[#A1A1AA] md:flex">
          <a
            href="/#services"
            className="transition-colors hover:text-[#1A1A1A] dark:hover:text-white"
          >
            Services
          </a>
          <a
            href="/#how-it-works"
            className="transition-colors hover:text-[#1A1A1A] dark:hover:text-white"
          >
            How it works
          </a>
          <a
            href="/#faq"
            className="transition-colors hover:text-[#1A1A1A] dark:hover:text-white"
          >
            FAQ
          </a>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E1E3E5] bg-white text-[#4B5563] hover:bg-[#F6F6F7] dark:border-[#38383C] dark:bg-[#1B1B1E] dark:text-[#A1A1AA] dark:hover:bg-[#27272A] cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {isAuthenticated ? (
            <Button onClick={() => navigate(getRoleHomePath(user?.role))}>
              Open Dashboard
            </Button>
          ) : (
            <>
              <Button variant="ghost" onClick={() => navigate("/login")}>
                Log in
              </Button>
              <Button onClick={() => navigate("/register")}>
                Book a Service
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E1E3E5] bg-white text-[#4B5563] dark:border-[#38383C] dark:bg-[#1B1B1E] dark:text-[#A1A1AA] cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            className="rounded-lg p-2 text-[#4B5563] hover:bg-[#F1F2F4] dark:text-[#A1A1AA] dark:hover:bg-[#27272A] cursor-pointer"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E1E3E5] bg-white px-4 py-4 dark:border-[#2E2E32] dark:bg-[#1B1B1E] md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-[#4B5563] dark:text-[#A1A1AA]">
            <a
              href="/#services"
              onClick={() => setMobileOpen(false)}
              className="py-1 hover:text-[#1A1A1A] dark:hover:text-white"
            >
              Services
            </a>
            <a
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="py-1 hover:text-[#1A1A1A] dark:hover:text-white"
            >
              How it works
            </a>
            <a
              href="/#faq"
              onClick={() => setMobileOpen(false)}
              className="py-1 hover:text-[#1A1A1A] dark:hover:text-white"
            >
              FAQ
            </a>
            <div className="mt-2 flex flex-col gap-2 border-t border-[#E1E3E5] pt-3 dark:border-[#2E2E32]">
              {isAuthenticated ? (
                <Button
                  onClick={() => {
                    setMobileOpen(false);
                    navigate(getRoleHomePath(user?.role));
                  }}
                >
                  Open Dashboard
                </Button>
              ) : (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setMobileOpen(false);
                      navigate("/login");
                    }}
                  >
                    Log in
                  </Button>
                  <Button
                    onClick={() => {
                      setMobileOpen(false);
                      navigate("/register");
                    }}
                  >
                    Book a Service
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
