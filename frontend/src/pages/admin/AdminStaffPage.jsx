import { useEffect, useMemo, useState } from "react";
import { Plus, Users } from "lucide-react";
import { toast } from "sonner";
import {
  createStaff,
  getAllStaff,
  updateStaffStatus,
} from "@/api/userApi";
import { getBookings } from "@/api/bookingApi";
import { getErrorMessage } from "@/api/axiosClient";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DataToolbar } from "@/components/shared/DataToolbar";
import { EmptyState } from "@/components/shared/EmptyState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  password: "",
  role: "mechanic",
};

export function AdminStaffPage() {
  const [staff, setStaff] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadData = async () => {
    try {
      const [sRes, bRes] = await Promise.all([getAllStaff(), getBookings()]);
      setStaff(sRes.staff || []);
      setBookings(bRes.bookings || []);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to load staff"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const workloadByStaff = useMemo(() => {
    const counts = {};
    bookings.forEach((b) => {
      const mechId = b.assignedMechanic?._id;
      if (mechId && !["completed", "cancelled"].includes(b.status)) {
        counts[mechId] = (counts[mechId] || 0) + 1;
      }
    });
    return counts;
  }, [bookings]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter((s) => {
      const matchRole = roleFilter === "all" || s.role === roleFilter;
      const matchSearch =
        !q || `${s.name} ${s.email} ${s.phone || ""}`.toLowerCase().includes(q);
      return matchRole && matchSearch;
    });
  }, [staff, search, roleFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      toast.error("Name, email, and password are required");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setSaving(true);
    try {
      await createStaff({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        role: form.role,
      });
      toast.success("Staff account created");
      setModalOpen(false);
      setForm(INITIAL_FORM);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to create staff account"));
    } finally {
      setSaving(false);
    }
  };

  const applyStatusChange = async (member, nextActive) => {
    setUpdatingStatus(true);
    try {
      await updateStaffStatus(member._id, nextActive);
      toast.success(
        `${member.name} ${nextActive ? "activated" : "deactivated"}`
      );
      setDeactivateTarget(null);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update staff status"));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleStatusClick = (member) => {
    if (member.isActive) {
      setDeactivateTarget(member);
    } else {
      applyStatusChange(member, true);
    }
  };

  return (
    <DashboardLayout
      title="Staff Management"
      subtitle="Create and manage workshop mechanics and receptionists"
      actions={
        <Button size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="h-3.5 w-3.5" />
          Add Staff
        </Button>
      }
    >
      <DataToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search staff by name or email..."
        filterValue={roleFilter}
        onFilterChange={setRoleFilter}
        filterOptions={[
          { value: "all", label: "All Roles" },
          { value: "mechanic", label: "Mechanics" },
          { value: "receptionist", label: "Receptionists" },
        ]}
      />

      {loading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No staff accounts found"
          description="Add a mechanic or receptionist to start assigning workshop operations."
          action={
            <Button size="sm" onClick={() => setModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              Add Staff
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <Card className="hidden overflow-hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Workload</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((member) => {
                  const activeJobs = workloadByStaff[member._id] || 0;
                  return (
                    <TableRow key={member._id}>
                      <TableCell className="font-medium">
                        {member.name}
                      </TableCell>
                      <TableCell className="text-xs text-[#4B5563] dark:text-[#D4D4D8]">
                        {member.email}
                      </TableCell>
                      <TableCell className="text-xs text-[#4B5563] dark:text-[#D4D4D8] tabular-nums">
                        {member.phone || "—"}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {member.role}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-[#4B5563] dark:text-[#D4D4D8] tabular-nums">
                        {member.role === "mechanic"
                          ? `${activeJobs} active`
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={member.isActive ? "success" : "danger"}
                        >
                          {member.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={updatingStatus}
                          onClick={() => handleStatusClick(member)}
                        >
                          {member.isActive ? "Deactivate" : "Activate"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {filtered.map((member) => {
              const activeJobs = workloadByStaff[member._id] || 0;
              return (
                <Card key={member._id}>
                  <CardContent className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold">{member.name}</p>
                        <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">{member.email}</p>
                      </div>
                      <Badge variant={member.isActive ? "success" : "danger"}>
                        {member.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#4B5563] dark:text-[#D4D4D8]">
                      <span className="capitalize">{member.role}</span>
                      {member.role === "mechanic" && (
                        <span className="tabular-nums">
                          {activeJobs} active jobs
                        </span>
                      )}
                    </div>
                    <div className="flex justify-end border-t border-[#F1F2F4] dark:border-[#2E2E32] pt-2.5">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={updatingStatus}
                        onClick={() => handleStatusClick(member)}
                      >
                        {member.isActive ? "Deactivate" : "Activate"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Staff Member"
        description="Create a new mechanic or receptionist account."
      >
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div className="space-y-1.5">
            <Label htmlFor="staffName">Full Name</Label>
            <Input
              id="staffName"
              placeholder="Ravi Kumar"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="staffEmail">Email</Label>
            <Input
              id="staffEmail"
              type="email"
              placeholder="staff@mygarage.local"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="staffRole">Role</Label>
              <Select
                id="staffRole"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="mechanic">Mechanic</option>
                <option value="receptionist">Receptionist</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="staffPhone">Phone</Label>
              <Input
                id="staffPhone"
                placeholder="+91 98765 00000"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="staffPassword">Temporary Password</Label>
            <Input
              id="staffPassword"
              type="password"
              placeholder="Minimum 6 characters"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Creating..." : "Create Staff"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={() => applyStatusChange(deactivateTarget, false)}
        loading={updatingStatus}
        title="Deactivate Staff Account"
        description={
          deactivateTarget
            ? `Are you sure you want to deactivate ${deactivateTarget.name}? They will no longer be able to log in or receive new assignments until reactivated.`
            : ""
        }
        confirmLabel="Deactivate"
      />
    </DashboardLayout>
  );
}
