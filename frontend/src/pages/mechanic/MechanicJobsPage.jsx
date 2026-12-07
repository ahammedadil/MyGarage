import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, ClipboardList, Eye, Play, Send } from "lucide-react";
import { toast } from "sonner";
import {
  getMyAssignedBookings,
  updateBookingStatus,
} from "@/api/bookingApi";
import { getErrorMessage } from "@/api/axiosClient";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DataToolbar } from "@/components/shared/DataToolbar";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { BookingTimeline } from "@/components/shared/BookingTimeline";
import { BookingDetailModal } from "@/components/shared/BookingDetailModal";
import { NotifyCustomerModal } from "@/components/shared/NotifyCustomerModal";
import { formatDateTime } from "@/lib/utils";

export function MechanicJobsPage() {
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(
    searchParams.get("status") || "all"
  );
  const [updatingId, setUpdatingId] = useState(null);
  const [detailJob, setDetailJob] = useState(null);
  const [notifyJob, setNotifyJob] = useState(null);

  const loadJobs = async () => {
    try {
      const res = await getMyAssignedBookings();
      setJobs(res.bookings || []);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to load assigned jobs"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchStatus = statusFilter === "all" || job.status === statusFilter;
      const text = `${job.serviceType} ${job.customer?.name || ""} ${
        job.vehicle?.make || ""
      } ${job.vehicle?.model || ""} ${
        job.vehicle?.registrationNumber || ""
      }`.toLowerCase();
      return matchStatus && (!q || text.includes(q));
    });
  }, [jobs, search, statusFilter]);

  const handleStatus = async (bookingId, status) => {
    setUpdatingId(bookingId);
    try {
      await updateBookingStatus(bookingId, status);
      toast.success(`Job marked as ${status}`);
      if (detailJob?._id === bookingId) {
        setDetailJob((prev) => (prev ? { ...prev, status } : null));
      }
      await loadJobs();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update job status"));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <DashboardLayout
      title="Assigned Jobs"
      subtitle="Start assigned services and mark them completed when finished"
    >
      <DataToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search vehicle, customer, or service..."
        filterValue={statusFilter}
        onFilterChange={setStatusFilter}
        filterOptions={[
          { value: "all", label: "All Statuses" },
          { value: "pending", label: "Pending" },
          { value: "confirmed", label: "Confirmed" },
          { value: "in-progress", label: "In Progress" },
          { value: "completed", label: "Completed" },
        ]}
      />

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No assigned jobs"
          description={
            jobs.length === 0
              ? "When an admin assigns a booking to you, it will appear here."
              : "No jobs match your search or status filter."
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((job) => {
            const canAct = !["completed", "cancelled"].includes(job.status);
            const isInProgress = job.status === "in-progress";

            return (
              <Card
                key={job._id}
                className="flex flex-col justify-between transition-all hover:border-[#C9CCCF] hover:shadow-sm"
              >
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-[#1A1A1A] dark:text-white">
                        {job.serviceType}
                      </h3>
                      <p className="text-xs text-[#616161] dark:text-[#A1A1AA] tabular-nums">
                        {formatDateTime(job.bookingDate)}
                      </p>
                    </div>
                    <StatusBadge status={job.status} />
                  </div>

                  {/* Visual Progress Indicator */}
                  <div className="rounded-lg border border-[#F1F2F4] dark:border-[#2E2E32] bg-[#FAFAFA] dark:bg-[#141417] p-3">
                    <BookingTimeline status={job.status} />
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#F1F2F4] dark:border-[#2E2E32] p-3 text-xs">
                    <div>
                      <p className="text-[#616161] dark:text-[#A1A1AA]">Vehicle</p>
                      <p className="mt-0.5 font-medium text-[#1A1A1A] dark:text-white">
                        {job.vehicle?.make} {job.vehicle?.model} (
                        {job.vehicle?.year})
                      </p>
                      <p className="text-[#616161] dark:text-[#A1A1AA] tabular-nums">
                        {job.vehicle?.registrationNumber} •{" "}
                        {job.vehicle?.fuelType}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#616161] dark:text-[#A1A1AA]">Customer</p>
                      <p className="mt-0.5 font-medium text-[#1A1A1A] dark:text-white">
                        {job.customer?.name || "—"}
                      </p>
                      <p className="truncate text-[#616161] dark:text-[#A1A1AA]">
                        {job.customer?.phone || job.customer?.email || "—"}
                      </p>
                    </div>
                  </div>

                  {job.problemDescription && (
                    <p className="text-xs text-[#4B5563] dark:text-[#D4D4D8]">
                      <span className="font-medium text-[#1A1A1A] dark:text-white">
                        Notes:{" "}
                      </span>
                      {job.problemDescription}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F2F4] dark:border-[#2E2E32] pt-3">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setDetailJob(job)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Job Details
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setNotifyJob(job)}
                      >
                        <Send className="h-3.5 w-3.5" />
                        Notify
                      </Button>
                    </div>

                    {canAct && (
                      <div className="flex items-center gap-2">
                        {!isInProgress ? (
                          <Button
                            size="sm"
                            disabled={updatingId === job._id}
                            onClick={() => handleStatus(job._id, "in-progress")}
                          >
                            <Play className="h-3.5 w-3.5" />
                            Start Service
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="primary"
                            disabled={updatingId === job._id}
                            onClick={() => handleStatus(job._id, "completed")}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Completed
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <BookingDetailModal
        booking={detailJob}
        open={Boolean(detailJob)}
        onClose={() => setDetailJob(null)}
        footer={
          detailJob && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const target = detailJob;
                  setDetailJob(null);
                  setNotifyJob(target);
                }}
              >
                <Send className="h-3.5 w-3.5" />
                Notify Customer
              </Button>
              {!["completed", "cancelled"].includes(detailJob.status) &&
                (detailJob.status !== "in-progress" ? (
                  <Button
                    size="sm"
                    disabled={updatingId === detailJob._id}
                    onClick={() => handleStatus(detailJob._id, "in-progress")}
                  >
                    <Play className="h-3.5 w-3.5" />
                    Start Service
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="primary"
                    disabled={updatingId === detailJob._id}
                    onClick={() => handleStatus(detailJob._id, "completed")}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark Completed
                  </Button>
                ))}
              <Button
                size="sm"
                variant="outline"
                onClick={() => setDetailJob(null)}
              >
                Close
              </Button>
            </>
          )
        }
      />

      <NotifyCustomerModal
        booking={notifyJob}
        open={Boolean(notifyJob)}
        onClose={() => setNotifyJob(null)}
        onSent={loadJobs}
      />
    </DashboardLayout>
  );
}
