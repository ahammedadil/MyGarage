import { useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { askAdminAssistant } from "@/api/aiApi";
import { getErrorMessage } from "@/api/axiosClient";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

const ADMIN_PROMPTS = [
  "How many bookings are pending today?",
  "Summarize today's service bookings.",
  "Which bookings are currently in progress?",
  "Which bookings have not been assigned to a mechanic?",
  "Give me a summary of completed services this week.",
  "Which mechanics have the most assigned bookings?",
];

export function AdminAssistantPage() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [latestMetrics, setLatestMetrics] = useState(null);

  const submitQuestion = async (qText) => {
    const trimmed = qText.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setQuestion("");
    try {
      const res = await askAdminAssistant(trimmed);
      setLatestMetrics(res.metricsSummary || null);
      setHistory((prev) => [
        { question: trimmed, answer: res.answer },
        ...prev,
      ]);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to query AI Admin Assistant"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout
      title="AI Workshop Assistant"
      subtitle="Ask operational questions backed by live MongoDB booking and mechanic records"
    >
      <Card>
        <CardHeader className="border-b border-[#F1F2F4] dark:border-[#2E2E32]">
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#008060]" />
            Ask About Workshop Operations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitQuestion(question);
            }}
            className="flex gap-2"
          >
            <Input
              placeholder="e.g. Which bookings have not been assigned to a mechanic?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <Button type="submit" disabled={loading}>
              <Send className="h-3.5 w-3.5" />
              {loading ? "Checking..." : "Ask"}
            </Button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {ADMIN_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                disabled={loading}
                onClick={() => submitQuestion(p)}
                className="rounded-md border border-[#E1E3E5] bg-[#FAFAFA] px-2.5 py-1 text-xs text-[#4B5563] hover:border-[#008060] hover:text-[#1A1A1A] dark:border-[#2E2E32] dark:bg-[#141417] dark:text-[#D4D4D8] cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {latestMetrics && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Pending Total", val: latestMetrics.pendingTotal },
            { label: "Today's Bookings", val: latestMetrics.todaysBookings },
            { label: "In Progress", val: latestMetrics.inProgress },
            { label: "Unassigned Active", val: latestMetrics.unassignedActive },
          ].map((m) => (
            <Card key={m.label}>
              <CardContent className="p-4">
                <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">
                  {m.label}
                </p>
                <p className="mt-1 text-xl font-bold tabular-nums text-[#1A1A1A] dark:text-white">
                  {m.val}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {loading && <Skeleton className="h-28 w-full rounded-xl" />}

      <div className="space-y-4">
        {history.map((item, idx) => (
          <Card key={idx}>
            <CardContent className="space-y-2 p-5">
              <p className="text-xs font-semibold text-[#008060]">
                {item.question}
              </p>
              <p className="whitespace-pre-line text-sm leading-relaxed text-[#1A1A1A] dark:text-[#F4F4F5]">
                {item.answer}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardLayout>
  );
}
