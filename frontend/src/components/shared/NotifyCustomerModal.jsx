import { useState } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { notifyCustomer } from "@/api/bookingApi";
import { getErrorMessage } from "@/api/axiosClient";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/input";

const PRESETS = [
  "Your vehicle service is completed and ready for pickup!",
  "Service has started on your vehicle.",
  "Please contact the workshop regarding an update on your vehicle.",
];

export function NotifyCustomerModal({ booking, open, onClose, onSent }) {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      toast.error("Please enter a message to send to the customer");
      return;
    }
    setSending(true);
    try {
      await notifyCustomer(booking._id, message.trim());
      toast.success("Customer notified");
      setMessage("");
      onSent?.();
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to send notification"));
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Notify Customer"
      description={
        booking
          ? `Send an update to ${booking.customer?.name || "customer"} (${booking.serviceType})`
          : ""
      }
    >
      <form onSubmit={handleSend} className="space-y-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#616161] dark:text-[#A1A1AA]">
            Quick messages
          </p>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setMessage(preset)}
                className="rounded-md border border-[#E1E3E5] bg-[#FAFAFA] px-2.5 py-1 text-left text-[11px] text-[#4B5563] transition-colors hover:border-[#008060] hover:text-[#1A1A1A] dark:border-[#2E2E32] dark:bg-[#141417] dark:text-[#D4D4D8] dark:hover:border-[#008060] dark:hover:text-white cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="notifyMessage">Message</Label>
          <Textarea
            id="notifyMessage"
            placeholder="Write a message for the customer..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={sending}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={sending}>
            <Send className="h-3.5 w-3.5" />
            {sending ? "Sending..." : "Send Notification"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
