import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { CarFront } from "lucide-react";
import { useAuth, getRoleHomePath } from "@/context/AuthContext";
import { getErrorMessage } from "@/api/axiosClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError("Name, email, and password are required.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      toast.success("Account created successfully");
      navigate(getRoleHomePath(user.role), { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err, "Registration failed");
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F6F7] px-4 py-12 dark:bg-[#111113]">
      <div className="w-full max-w-sm">
        <Link
          to="/"
          className="mb-6 flex items-center justify-center gap-2.5"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1A1A1A] text-white dark:bg-[#008060]">
            <CarFront className="h-4.5 w-4.5 text-[#36D399] dark:text-white" />
          </div>
          <span className="text-lg font-semibold tracking-tight text-[#1A1A1A] dark:text-white">
            MyGarage
          </span>
        </Link>

        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="mb-5">
              <h1 className="text-lg font-semibold text-[#1A1A1A] dark:text-white">
                Create your account
              </h1>
              <p className="mt-1 text-xs text-[#616161] dark:text-[#A1A1AA]">
                Register as a customer to add your vehicles and book services.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-lg border border-[#FECDCA] bg-[#FEECEB] px-3 py-2 text-xs text-[#B42318]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="Alex Johnson"
                  value={form.name}
                  onChange={handleChange("name")}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="alex@example.com"
                  value={form.email}
                  onChange={handleChange("email")}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone (optional)</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={handleChange("phone")}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={form.password}
                  onChange={handleChange("password")}
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Creating account..." : "Create account"}
              </Button>
            </form>

            <p className="mt-5 text-center text-xs text-[#616161]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-medium text-[#1A1A1A] underline underline-offset-2 hover:text-[#008060]"
              >
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
