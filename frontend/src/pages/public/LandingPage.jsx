import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarCheck,
  Car,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth, getRoleHomePath } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const SERVICES = [
  {
    title: "General Service",
    description:
      "Multi-point safety inspection, fluid top-ups, and preventive maintenance tailored to your vehicle.",
    icon: ClipboardCheck,
  },
  {
    title: "Oil Change",
    description:
      "Engine oil and filter replacement with diagnostic checks to keep your engine running smoothly.",
    icon: Wrench,
  },
  {
    title: "Brake Inspection & Repair",
    description:
      "Brake pad inspection, rotor checks, and fluid service handled by our workshop team.",
    icon: ShieldCheck,
  },
  {
    title: "Battery & EV Check",
    description:
      "Battery health checks, charging system diagnostics, and electrical inspection for modern vehicles.",
    icon: Car,
  },
];

const STEPS = [
  {
    step: "01",
    title: "Add your vehicle",
    description:
      "Create an account and save your vehicle details—make, model, year, fuel type, and registration number.",
  },
  {
    step: "02",
    title: "Submit a booking request",
    description:
      "Choose your service type, preferred date, and describe any symptoms for our workshop team.",
  },
  {
    step: "03",
    title: "Track service progress",
    description:
      "Follow every stage from workshop confirmation and mechanic assignment to completion in your portal.",
  },
];

const FAQS = [
  {
    q: "How does booking confirmation work?",
    a: "When you submit a booking request, its status starts as Pending. Our workshop receptionist or admin reviews your request, confirms the appointment, and assigns a mechanic.",
  },
  {
    q: "Can I cancel a booking if my plans change?",
    a: "Yes. You can cancel any booking directly from your dashboard as long as its status is still Pending.",
  },
  {
    q: "Can I manage more than one vehicle?",
    a: "Yes. You can add multiple vehicles (Petrol, Diesel, Electric, Hybrid, or CNG) to My Vehicles and choose any of them when booking a service.",
  },
  {
    q: "How do I know when my vehicle is ready?",
    a: "Open your Bookings page or Booking Details view anytime to see the current status—Pending, Confirmed, In Progress, or Completed.",
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [openFaq, setOpenFaq] = useState(0);

  const handleBookService = (serviceTitle) => {
    if (isAuthenticated && user?.role === "customer") {
      navigate(`/customer/bookings?service=${encodeURIComponent(serviceTitle)}`);
      return;
    }
    if (isAuthenticated) {
      navigate(getRoleHomePath(user?.role));
      return;
    }
    navigate("/register");
  };

  return (
    <div className="min-h-screen bg-[#F6F6F7] text-[#1A1A1A] dark:bg-[#111113] dark:text-[#F4F4F5]">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E1E3E5] bg-white dark:border-[#2E2E32] dark:bg-[#1B1B1E]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E1E3E5] bg-[#F6F6F7] px-3 py-1 text-xs font-medium text-[#4B5563] dark:border-[#38383C] dark:bg-[#27272A] dark:text-[#D4D4D8]">
                <span className="h-2 w-2 rounded-full bg-[#008060]" />
                Vehicle Workshop & Service Management
              </div>
              <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#1A1A1A] dark:text-white sm:text-5xl sm:leading-[1.12]">
                Vehicle servicing, organized from booking to pickup.
              </h1>
              <p className="mt-4 max-w-xl text-base text-[#616161] dark:text-[#A1A1AA] sm:text-lg">
                Manage your garage, submit service booking requests online, and
                follow mechanic progress from one clean workspace.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button
                  size="lg"
                  onClick={() => handleBookService("General Service")}
                >
                  Book a Service
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate("/login")}
                >
                  Sign in to Portal
                </Button>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-5 text-xs font-medium text-[#616161] dark:text-[#A1A1AA]">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#008060]" />
                  Online booking requests
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#008060]" />
                  Workshop confirmation & assignment
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#008060]" />
                  Service progress tracking
                </span>
              </div>
            </div>

            {/* Clean Workshop Preview Card */}
            <div className="lg:col-span-5">
              <Card className="overflow-hidden shadow-md">
                <div className="flex items-center justify-between border-b border-[#E1E3E5] bg-[#1A1A1A] px-4 py-3 text-white dark:border-[#2E2E32]">
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <CalendarCheck className="h-4 w-4 text-[#36D399]" />
                    <span>Service Progress Tracker</span>
                  </div>
                  <span className="rounded-full bg-[#303033] px-2 py-0.5 text-[11px] text-[#D4D4D8]">
                    Sample View
                  </span>
                </div>
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-center justify-between border-b border-[#F1F2F4] pb-3 dark:border-[#2E2E32]">
                    <div>
                      <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">
                        Vehicle
                      </p>
                      <p className="text-sm font-semibold">
                        Toyota Innova (2022)
                      </p>
                      <p className="text-xs text-[#616161] dark:text-[#A1A1AA] tabular-nums">
                        KL07AB1234 • Diesel
                      </p>
                    </div>
                    <span className="rounded-full bg-[#F3EEFF] px-2.5 py-1 text-xs font-medium text-[#5B21B6]">
                      In Progress
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {[
                      { label: "Booking request submitted", done: true },
                      { label: "Confirmed by workshop", done: true },
                      {
                        label: "Mechanic working on General Service",
                        active: true,
                      },
                      { label: "Service completed", done: false },
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 text-xs">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            item.done
                              ? "bg-[#008060]"
                              : item.active
                              ? "bg-[#6D28D9]"
                              : "bg-[#D1D5DB] dark:bg-[#3F3F46]"
                          }`}
                        />
                        <span
                          className={
                            item.done || item.active
                              ? "font-medium text-[#1A1A1A] dark:text-white"
                              : "text-[#8C9196]"
                          }
                        >
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#1A1A1A] dark:text-white">
            Workshop services built for reliability
          </h2>
          <p className="mt-2 text-sm text-[#616161] dark:text-[#A1A1AA]">
            Select a service below to start a booking request for your vehicle.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <Card
                key={service.title}
                className="flex flex-col justify-between transition-all hover:border-[#C9CCCF] hover:shadow-sm dark:hover:border-[#3F3F46]"
              >
                <CardContent className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-[#E1E3E5] bg-[#F6F6F7] text-[#1A1A1A] dark:border-[#38383C] dark:bg-[#27272A] dark:text-white">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-sm font-semibold text-[#1A1A1A] dark:text-white">
                      {service.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#616161] dark:text-[#A1A1AA]">
                      {service.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBookService(service.title)}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#008060] hover:text-[#006E52] cursor-pointer"
                  >
                    Book this service
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-y border-[#E1E3E5] bg-white dark:border-[#2E2E32] dark:bg-[#1B1B1E]"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight text-[#1A1A1A] dark:text-white">
            How MyGarage works
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-[#E1E3E5] bg-[#FAFAFA] p-5 dark:border-[#2E2E32] dark:bg-[#141417]"
              >
                <span className="text-xs font-semibold text-[#008060] tabular-nums">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-base font-semibold text-[#1A1A1A] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#616161] dark:text-[#A1A1AA]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#1A1A1A] dark:text-white">
            Frequently asked questions
          </h2>
          <p className="mt-2 text-sm text-[#616161] dark:text-[#A1A1AA]">
            Everything you need to know about booking and tracking your vehicle
            service.
          </p>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <Card key={item.q} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-[#FAFAFA] dark:hover:bg-[#242429] cursor-pointer"
                >
                  <span className="text-sm font-medium text-[#1A1A1A] dark:text-white">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-[#616161] transition-transform dark:text-[#A1A1AA]",
                      isOpen && "rotate-180"
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#F1F2F4] px-4 py-3 text-xs leading-relaxed text-[#616161] dark:border-[#2E2E32] dark:text-[#A1A1AA]">
                    {item.a}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      {/* Role Portal Callout */}
      <section id="roles" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <Card className="border-[#1A1A1A] bg-[#1A1A1A] text-white dark:border-[#2E2E32]">
          <CardContent className="flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">
                Ready to book your next service?
              </h2>
              <p className="mt-1 text-sm text-[#A1A1AA]">
                Create a customer account or sign in as workshop staff to manage
                bookings.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" onClick={() => navigate("/register")}>
                Create Account
              </Button>
              <Link
                to="/login"
                className="inline-flex h-9 items-center justify-center rounded-lg border border-[#38383C] bg-[#262629] px-4 text-sm font-medium text-white transition-colors hover:bg-[#303033]"
              >
                Staff & Customer Login
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>

      <footer className="border-t border-[#E1E3E5] bg-white py-6 text-center text-xs text-[#616161] dark:border-[#2E2E32] dark:bg-[#1B1B1E] dark:text-[#A1A1AA]">
        © {new Date().getFullYear()} MyGarage Workshop Management. All rights
        reserved.
      </footer>
    </div>
  );
}
