import { useEffect, useState } from "react";
import { Info, Mail, Phone, Shield, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { getMyProfile } from "@/api/userApi";
import { getErrorMessage } from "@/api/axiosClient";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";

export function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await getMyProfile();
        if (active) setProfile(res.user);
      } catch (err) {
        toast.error(getErrorMessage(err, "Failed to load profile"));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardLayout title="Profile" subtitle="Your account and role details">
      {loading ? (
        <Card className="max-w-2xl">
          <CardContent className="space-y-4 p-6">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-72" />
            <Skeleton className="h-20 w-full" />
          </CardContent>
        </Card>
      ) : (
        <div className="max-w-2xl space-y-4">
          <Card>
            <CardHeader className="border-b border-[#F1F2F4] dark:border-[#2E2E32]">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1A1A1A] text-base font-semibold text-white">
                    {profile?.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <div>
                    <CardTitle className="text-base">{profile?.name}</CardTitle>
                    <p className="text-xs text-[#616161] dark:text-[#A1A1AA] capitalize">
                      {profile?.role} account
                    </p>
                  </div>
                </div>
                <Badge variant={profile?.isActive ? "success" : "danger"}>
                  {profile?.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-5 p-6 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 text-[#616161] dark:text-[#A1A1AA]" />
                <div>
                  <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">Email</p>
                  <p className="text-sm font-medium">{profile?.email || "—"}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 text-[#616161] dark:text-[#A1A1AA]" />
                <div>
                  <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">Phone</p>
                  <p className="text-sm font-medium">
                    {profile?.phone || "Not provided"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Shield className="mt-0.5 h-4 w-4 text-[#616161] dark:text-[#A1A1AA]" />
                <div>
                  <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">Role</p>
                  <p className="text-sm font-medium capitalize">
                    {profile?.role}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <UserCheck className="mt-0.5 h-4 w-4 text-[#616161] dark:text-[#A1A1AA]" />
                <div>
                  <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">Member Since</p>
                  <p className="text-sm font-medium tabular-nums">
                    {formatDate(profile?.createdAt)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center gap-2.5 rounded-xl border border-[#E1E3E5] bg-white px-4 py-3 text-xs text-[#616161] dark:border-[#2E2E32] dark:bg-[#1B1B1E] dark:text-[#A1A1AA]">
            <Info className="h-4 w-4 shrink-0 text-[#8C9196]" />
            <span>
              Account details are synced from your workshop profile. Contact an
              administrator if your role or status needs to be updated.
            </span>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
