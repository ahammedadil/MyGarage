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

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }

    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      toast.success(`Welcome back, ${user.name}`);
      navigate(getRoleHomePath(user.role), { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err, "Invalid email or password");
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
                Sign in to your account
              </h1>
              <p className="mt-1 text-xs text-[#616161] dark:text-[#A1A1AA]">
                Enter your email and password to access your workshop portal.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-lg border border-[#FECDCA] bg-[#FEECEB] px-3 py-2 text-xs text-[#B42318]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Signing in..." : "Sign in"}
              </Button>
            </form>

            <p className="mt-5 text-center text-xs text-[#616161]">
              New to MyGarage?{" "}
              <Link
                to="/register"
                className="font-medium text-[#1A1A1A] underline underline-offset-2 hover:text-[#008060]"
              >
                Create a customer account
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
