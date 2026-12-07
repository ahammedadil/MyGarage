import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, ClipboardList, Clock, Wrench } from "lucide-react";
import { toast } from "sonner";
import { getMyAssignedBookings } from "@/api/bookingApi";
import { getErrorMessage } from "@/api/axiosClient";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/utils";

export function MechanicDashboard() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await getMyAssignedBookings();
        if (active) setJobs(res.bookings || []);
      } catch (err) {
        toast.error(getErrorMessage(err, "Failed to load assigned jobs"));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const activeJobs = jobs.filter(
    (j) => !["completed", "cancelled"].includes(j.status)
  );
  const inProgress = jobs.filter((j) => j.status === "in-progress");
  const completed = jobs.filter((j) => j.status === "completed");

  return (
    <DashboardLayout
      title="Mechanic Workbench"
      subtitle="View your active service assignments and completed history"
      actions={
        <Button size="sm" onClick={() => navigate("/mechanic/jobs")}>
          Open Assigned Jobs
        </Button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Assigned"
          value={jobs.length}
          icon={ClipboardList}
          loading={loading}
          to="/mechanic/jobs"
        />
        <StatCard
          label="Active Queue"
          value={activeJobs.length}
          icon={Clock}
          loading={loading}
          to="/mechanic/jobs"
        />
        <StatCard
          label="In Progress"
          value={inProgress.length}
          icon={Wrench}
          loading={loading}
          to="/mechanic/jobs?status=in-progress"
        />
        <StatCard
          label="Completed"
          value={completed.length}
          icon={CheckCircle2}
          loading={loading}
          to="/mechanic/jobs?status=completed"
        />
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        {/* Active Jobs Only */}
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#F1F2F4] p-4 sm:p-5 sm:pb-3 dark:border-[#2E2E32]">
            <CardTitle>Active Jobs</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              className="shrink-0"
              onClick={() => navigate("/mechanic/jobs")}
            >
              Manage
            </Button>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            {loading ? (
              <Skeleton className="h-24 w-full" />
            ) : activeJobs.length === 0 ? (
              <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">
                No active jobs in your queue right now.
              </p>
            ) : (
              <div className="divide-y divide-[#F1F2F4] dark:divide-[#2E2E32]">
                {activeJobs.slice(0, 5).map((job) => (
                  <div
                    key={job._id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#1A1A1A] dark:text-white">
                        {job.serviceType}
                      </p>
                      <p className="truncate text-xs text-[#616161] dark:text-[#A1A1AA]">
                        {job.vehicle?.make} {job.vehicle?.model} (
                        {job.vehicle?.registrationNumber}) •{" "}
                        <span className="tabular-nums">
                          {formatDate(job.bookingDate)}
                        </span>
                      </p>
                    </div>
                    <div className="shrink-0">
                      <StatusBadge status={job.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recently Completed Jobs */}
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#F1F2F4] p-4 sm:p-5 sm:pb-3 dark:border-[#2E2E32]">
            <CardTitle>Recently Completed</CardTitle>
            <span className="shrink-0 text-xs font-medium text-[#616161] dark:text-[#A1A1AA] tabular-nums">
              {completed.length} total
            </span>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            {loading ? (
              <Skeleton className="h-24 w-full" />
            ) : completed.length === 0 ? (
              <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">
                Completed service jobs will appear here.
              </p>
            ) : (
              <div className="divide-y divide-[#F1F2F4] dark:divide-[#2E2E32]">
                {completed.slice(0, 5).map((job) => (
                  <div
                    key={job._id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#1A1A1A] dark:text-white">
                        {job.serviceType}
                      </p>
                      <p className="truncate text-xs text-[#616161] dark:text-[#A1A1AA]">
                        {job.vehicle?.make} {job.vehicle?.model} (
                        {job.vehicle?.registrationNumber}) •{" "}
                        <span className="tabular-nums">
                          {formatDate(job.bookingDate)}
                        </span>
                      </p>
                    </div>
                    <div className="shrink-0">
                      <StatusBadge status={job.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
