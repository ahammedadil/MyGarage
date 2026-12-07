import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarPlus, Car, Eye, Fuel, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  addVehicle,
  deleteVehicle,
  getMyVehicles,
  updateVehicle,
} from "@/api/vehicleApi";
import { getErrorMessage } from "@/api/axiosClient";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { DataToolbar } from "@/components/shared/DataToolbar";
import { EmptyState } from "@/components/shared/EmptyState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { formatDate } from "@/lib/utils";

const FUEL_TYPES = ["Petrol", "Diesel", "Electric", "Hybrid", "CNG"];

const INITIAL_FORM = {
  make: "",
  model: "",
  year: new Date().getFullYear(),
  registrationNumber: "",
  fuelType: "Petrol",
};

export function GaragePage() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [fuelFilter, setFuelFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const [detailVehicle, setDetailVehicle] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadVehicles = async () => {
    try {
      const res = await getMyVehicles();
      setVehicles(res.vehicles || []);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to load vehicles"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVehicles();
  }, []);

  const filtered = useMemo(() => {
    return vehicles.filter((v) => {
      const matchesFuel = fuelFilter === "all" || v.fuelType === fuelFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        `${v.make} ${v.model} ${v.registrationNumber}`.toLowerCase().includes(q);
      return matchesFuel && matchesSearch;
    });
  }, [vehicles, search, fuelFilter]);

  const openAdd = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (vehicle) => {
    setEditingId(vehicle._id);
    setForm({
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      registrationNumber: vehicle.registrationNumber,
      fuelType: vehicle.fuelType,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const yearNum = Number(form.year);
    if (
      !form.make.trim() ||
      !form.model.trim() ||
      !form.registrationNumber.trim()
    ) {
      toast.error("Please fill in all required vehicle details");
      return;
    }
    if (yearNum < 1950 || yearNum > new Date().getFullYear() + 1) {
      toast.error("Please enter a valid manufacturing year");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        make: form.make.trim(),
        model: form.model.trim(),
        year: yearNum,
        registrationNumber: form.registrationNumber.trim().toUpperCase(),
        fuelType: form.fuelType,
      };

      if (editingId) {
        await updateVehicle(editingId, payload);
        toast.success("Vehicle updated");
      } else {
        await addVehicle(payload);
        toast.success("Vehicle added to your garage");
      }
      setModalOpen(false);
      await loadVehicles();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to save vehicle"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteVehicle(deleteTarget._id);
      toast.success("Vehicle removed");
      setVehicles((prev) => prev.filter((v) => v._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete vehicle"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="My Vehicles"
      subtitle="Manage the vehicles in your garage"
      actions={
        <Button size="sm" onClick={openAdd}>
          <Plus className="h-3.5 w-3.5" />
          Add Vehicle
        </Button>
      }
    >
      <DataToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search make, model, or plate..."
        filterValue={fuelFilter}
        onFilterChange={setFuelFilter}
        filterOptions={[
          { value: "all", label: "All Fuel Types" },
          ...FUEL_TYPES.map((f) => ({ value: f, label: f })),
        ]}
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-44 w-full rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Car}
          title={
            vehicles.length === 0 ? "No vehicles added" : "No matching vehicles"
          }
          description={
            vehicles.length === 0
              ? "Add your first vehicle to start booking workshop services."
              : "Try clearing your search or fuel filter."
          }
          action={
            vehicles.length === 0 && (
              <Button size="sm" onClick={openAdd}>
                <Plus className="h-3.5 w-3.5" />
                Add Vehicle
              </Button>
            )
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((vehicle) => (
            <Card
              key={vehicle._id}
              className="flex flex-col justify-between transition-all hover:border-[#C9CCCF] hover:shadow-sm"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#1A1A1A] dark:text-white">
                      {vehicle.make} {vehicle.model}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[#616161] dark:text-[#A1A1AA] tabular-nums">
                      {vehicle.registrationNumber}
                    </p>
                  </div>
                  <Badge variant="outline" className="tabular-nums">
                    {vehicle.year}
                  </Badge>
                </div>

                <div className="mt-3 flex items-center gap-1.5 text-xs text-[#616161] dark:text-[#A1A1AA]">
                  <Fuel className="h-3.5 w-3.5" />
                  <span>{vehicle.fuelType}</span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F1F2F4] dark:border-[#2E2E32] pt-3">
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDetailVehicle(vehicle)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Details
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() =>
                        navigate(`/customer/bookings?vehicle=${vehicle._id}`)
                      }
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      Book
                    </Button>
                  </div>

                  <div className="flex items-center gap-0.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(vehicle)}
                      title="Edit vehicle"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(vehicle)}
                      className="text-[#D72C0D] hover:bg-[#FEECEB] hover:text-[#B42318]"
                      title="Delete vehicle"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Vehicle" : "Add Vehicle"}
        description="Enter your vehicle registration and specifications."
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="make">Make (Brand)</Label>
              <Input
                id="make"
                placeholder="e.g. Toyota"
                value={form.make}
                onChange={(e) => setForm({ ...form, make: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="model">Model</Label>
              <Input
                id="model"
                placeholder="e.g. Innova"
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="year">Year</Label>
              <Input
                id="year"
                type="number"
                min="1950"
                max={new Date().getFullYear() + 1}
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fuelType">Fuel Type</Label>
              <Select
                id="fuelType"
                value={form.fuelType}
                onChange={(e) => setForm({ ...form, fuelType: e.target.value })}
              >
                {FUEL_TYPES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg">Registration Number</Label>
            <Input
              id="reg"
              placeholder="e.g. KL07AB1234"
              value={form.registrationNumber}
              onChange={(e) =>
                setForm({
                  ...form,
                  registrationNumber: e.target.value.toUpperCase(),
                })
              }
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
              {saving ? "Saving..." : editingId ? "Save Changes" : "Add Vehicle"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Vehicle Details Modal */}
      <Dialog
        open={Boolean(detailVehicle)}
        onClose={() => setDetailVehicle(null)}
        title={
          detailVehicle
            ? `${detailVehicle.make} ${detailVehicle.model}`
            : "Vehicle Details"
        }
        description="Registered vehicle details"
      >
        {detailVehicle && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#F1F2F4] dark:border-[#2E2E32] bg-[#FAFAFA] dark:bg-[#141417] p-3.5 text-xs">
              <div>
                <p className="text-[#616161] dark:text-[#A1A1AA]">Make</p>
                <p className="mt-0.5 font-semibold text-[#1A1A1A] dark:text-white">
                  {detailVehicle.make}
                </p>
              </div>
              <div>
                <p className="text-[#616161] dark:text-[#A1A1AA]">Model</p>
                <p className="mt-0.5 font-semibold text-[#1A1A1A] dark:text-white">
                  {detailVehicle.model}
                </p>
              </div>
              <div>
                <p className="text-[#616161] dark:text-[#A1A1AA]">Registration</p>
                <p className="mt-0.5 font-semibold text-[#1A1A1A] dark:text-white tabular-nums">
                  {detailVehicle.registrationNumber}
                </p>
              </div>
              <div>
                <p className="text-[#616161] dark:text-[#A1A1AA]">Year & Fuel</p>
                <p className="mt-0.5 font-semibold text-[#1A1A1A] dark:text-white tabular-nums">
                  {detailVehicle.year} • {detailVehicle.fuelType}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[#616161] dark:text-[#A1A1AA]">Added On</p>
                <p className="mt-0.5 font-medium text-[#1A1A1A] dark:text-white tabular-nums">
                  {formatDate(detailVehicle.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setDetailVehicle(null)}
              >
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  const id = detailVehicle._id;
                  setDetailVehicle(null);
                  navigate(`/customer/bookings?vehicle=${id}`);
                }}
              >
                Book Service
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Remove Vehicle"
        description={
          deleteTarget
            ? `Are you sure you want to remove ${deleteTarget.make} ${deleteTarget.model} (${deleteTarget.registrationNumber}) from your garage?`
            : ""
        }
        confirmLabel="Remove Vehicle"
      />
    </DashboardLayout>
  );
}
