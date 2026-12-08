import { useEffect, useMemo, useState } from "react";
import { Layers, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  createService,
  getServices,
  updateService,
} from "@/api/serviceApi";
import { getErrorMessage } from "@/api/axiosClient";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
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

const CATEGORIES = [
  "General Maintenance",
  "Engine Services",
  "Brake Services",
  "AC and Cooling System",
  "Electrical and Battery Services",
  "Tyre and Wheel Services",
  "Suspension and Steering",
  "Transmission and Clutch",
  "Body and Additional Services",
];

export function AdminServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category: CATEGORIES[0],
    description: "",
  });

  const loadServices = async () => {
    try {
      const res = await getServices(true);
      setServices(res.services || []);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to load service catalog"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((s) => {
      const matchCat = catFilter === "all" || s.category === catFilter;
      const matchSearch =
        !q || `${s.name} ${s.category} ${s.description}`.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [services, search, catFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Service name is required");
      return;
    }
    setSaving(true);
    try {
      await createService({
        name: form.name.trim(),
        category: form.category,
        description: form.description.trim(),
      });
      toast.success("Service added");
      setModalOpen(false);
      setForm({ name: "", category: CATEGORIES[0], description: "" });
      await loadServices();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to add service"));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (svc) => {
    try {
      await updateService(svc._id, { isActive: !svc.isActive });
      toast.success(
        `${svc.name} ${!svc.isActive ? "enabled" : "disabled"}`
      );
      await loadServices();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update service"));
    }
  };

  return (
    <DashboardLayout
      title="Service Catalog"
      subtitle="Configure the services offered by your workshop and used by the AI Advisor"
      actions={
        <Button size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="h-3.5 w-3.5" />
          Add Service
        </Button>
      }
    >
      <DataToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search service or category..."
        filterValue={catFilter}
        onFilterChange={setCatFilter}
        filterOptions={[
          { value: "all", label: "All Categories" },
          ...CATEGORIES.map((c) => ({ value: c, label: c })),
        ]}
      />

      {loading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No services found"
          description="Try clearing your search or category filter."
        />
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((svc) => (
                <TableRow key={svc._id}>
                  <TableCell>
                    <p className="font-medium">{svc.name}</p>
                    {svc.description && (
                      <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">
                        {svc.description}
                      </p>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-[#4B5563] dark:text-[#D4D4D8]">
                    {svc.category}
                  </TableCell>
                  <TableCell>
                    <Badge variant={svc.isActive ? "success" : "default"}>
                      {svc.isActive ? "Offered" : "Disabled"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleActive(svc)}
                    >
                      {svc.isActive ? "Disable" : "Enable"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Workshop Service"
        description="Add a new service offering to your workshop catalog."
      >
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div className="space-y-1.5">
            <Label htmlFor="svcName">Service Name</Label>
            <Input
              id="svcName"
              placeholder="e.g. Hybrid Battery Thermal Check"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="svcCat">Category</Label>
            <Select
              id="svcCat"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="svcDesc">Description (optional)</Label>
            <Textarea
              id="svcDesc"
              placeholder="Brief notes about what is included..."
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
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
              {saving ? "Saving..." : "Add Service"}
            </Button>
          </div>
        </form>
      </Dialog>
    </DashboardLayout>
  );
}
