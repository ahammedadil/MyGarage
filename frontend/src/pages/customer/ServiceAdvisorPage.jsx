import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Car,
  CheckCircle2,
  HelpCircle,
  Send,
  Sparkles,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { getMyVehicles } from "@/api/vehicleApi";
import { askServiceAdvisor } from "@/api/aiApi";
import { getErrorMessage } from "@/api/axiosClient";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea, Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/EmptyState";

const EXAMPLE_SYMPTOMS = [
  "My car makes a clicking sound when I start it.",
  "There is a squeaking noise whenever I press the brakes.",
  "The AC is blowing warm air even at the lowest temperature.",
  "The engine temperature gauge rises in slow traffic.",
];

const URGENCY_BADGE = {
  low: { label: "Low Urgency", variant: "success" },
  moderate: { label: "Moderate Urgency", variant: "warning" },
  urgent: { label: "Urgent Inspection", variant: "danger" },
};

export function ServiceAdvisorPage() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [selectedVehicleId, setSelectedVehicleId] = useState("");
  const [problem, setProblem] = useState("");
  const [followUpAnswer, setFollowUpAnswer] = useState("");
  const [history, setHistory] = useState([]);

  const [analyzing, setAnalyzing] = useState(false);
  const [advice, setAdvice] = useState(null);
  const [bookingDraft, setBookingDraft] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await getMyVehicles();
        if (active) {
          const list = res.vehicles || [];
          setVehicles(list);
          if (list.length > 0) setSelectedVehicleId(list[0]._id);
        }
      } catch (err) {
        toast.error(getErrorMessage(err, "Failed to load vehicles"));
      } finally {
        if (active) setLoadingVehicles(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const runAnalysis = async (problemText, nextHistory = []) => {
    if (!selectedVehicleId) {
      toast.error("Please select a vehicle first");
      return;
    }
    if (!problemText.trim()) {
      toast.error("Please describe your vehicle problem");
      return;
    }

    setAnalyzing(true);
    try {
      const res = await askServiceAdvisor({
        vehicleId: selectedVehicleId,
        problemDescription: problemText.trim(),
        followUpHistory: nextHistory,
      });
      setAdvice(res.advice);
      setBookingDraft(res.bookingDraft);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to analyze problem"));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleInitialSubmit = (e) => {
    e.preventDefault();
    const initialHistory = [{ role: "user", text: problem.trim() }];
    setHistory(initialHistory);
    runAnalysis(problem, initialHistory);
  };

  const handleFollowUpSubmit = (e) => {
    e.preventDefault();
    if (!followUpAnswer.trim()) return;
    const nextHistory = [
      ...history,
      ...(advice?.followUpQuestions?.length
        ? [{ role: "assistant", text: advice.followUpQuestions.join(" ") }]
        : []),
      { role: "user", text: followUpAnswer.trim() },
    ];
    setHistory(nextHistory);
    setFollowUpAnswer("");
    runAnalysis(problem, nextHistory);
  };

  const handleContinueToBooking = () => {
    if (!bookingDraft) return;
    navigate("/customer/bookings", {
      state: { aiDraft: bookingDraft },
    });
  };

  const urgencyMeta = URGENCY_BADGE[advice?.urgency] || URGENCY_BADGE.moderate;

  return (
    <DashboardLayout
      title="AI Service Advisor"
      subtitle="Describe a vehicle symptom to get possible causes, follow-up checks, and a service booking draft"
    >
      {loadingVehicles ? (
        <Skeleton className="h-48 w-full rounded-xl" />
      ) : vehicles.length === 0 ? (
        <EmptyState
          icon={Car}
          title="No vehicles in your garage"
          description="Add your vehicle first so the AI Service Advisor can tailor recommendations to your car."
          action={
            <Button size="sm" onClick={() => navigate("/customer/garage")}>
              Add Vehicle
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Problem Input */}
          <Card className="lg:col-span-5 h-fit">
            <CardHeader className="border-b border-[#F1F2F4] dark:border-[#2E2E32]">
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#008060]" />
                Describe Your Issue
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              <form onSubmit={handleInitialSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="advisorVehicle">Select Vehicle</Label>
                  <Select
                    id="advisorVehicle"
                    value={selectedVehicleId}
                    onChange={(e) => {
                      setSelectedVehicleId(e.target.value);
                      setAdvice(null);
                      setBookingDraft(null);
                      setHistory([]);
                    }}
                  >
                    {vehicles.map((v) => (
                      <option key={v._id} value={v._id}>
                        {v.make} {v.model} ({v.year}) — {v.registrationNumber}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="symptomInput">
                    What problem or symptom are you noticing?
                  </Label>
                  <Textarea
                    id="symptomInput"
                    placeholder="e.g. My car makes a clicking sound when I start it..."
                    value={problem}
                    onChange={(e) => setProblem(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-medium text-[#616161] dark:text-[#A1A1AA]">
                    Try an example:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {EXAMPLE_SYMPTOMS.map((ex) => (
                      <button
                        key={ex}
                        type="button"
                        onClick={() => setProblem(ex)}
                        className="rounded-md border border-[#E1E3E5] bg-[#FAFAFA] px-2.5 py-1 text-left text-[11px] text-[#4B5563] hover:border-[#008060] hover:text-[#1A1A1A] dark:border-[#2E2E32] dark:bg-[#141417] dark:text-[#D4D4D8] dark:hover:border-[#008060] cursor-pointer"
                      >
                        {ex}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={analyzing}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {analyzing ? "Analyzing symptom..." : "Analyze Vehicle Issue"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Right: Structured AI Advice + Booking Draft */}
          <div className="lg:col-span-7 space-y-4">
            {analyzing ? (
              <Card>
                <CardContent className="space-y-3 p-6">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-16 w-full" />
                </CardContent>
              </Card>
            ) : !advice ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#E1E3E5] bg-[#F6F6F7] text-[#008060] dark:border-[#38383C] dark:bg-[#27272A]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-semibold text-[#1A1A1A] dark:text-white">
                    AI Vehicle Service Advisor
                  </h3>
                  <p className="mx-auto mt-1 max-w-md text-xs text-[#616161] dark:text-[#A1A1AA]">
                    Select a vehicle and describe your symptom to get possible
                    causes, urgency guidance, follow-up questions, and a
                    pre-filled booking draft.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-[#F1F2F4] dark:border-[#2E2E32]">
                    <CardTitle>Assessment Summary</CardTitle>
                    <Badge variant={urgencyMeta.variant}>
                      {advice.urgency === "urgent" && (
                        <AlertTriangle className="h-3 w-3" />
                      )}
                      {urgencyMeta.label}
                    </Badge>
                  </CardHeader>
                  <CardContent className="space-y-4 p-5">
                    <p className="text-sm text-[#1A1A1A] dark:text-white">
                      {advice.symptomSummary}
                    </p>
                    {advice.urgencyNote && (
                      <p className="rounded-lg border border-[#E1E3E5] bg-[#FAFAFA] px-3 py-2 text-xs text-[#4B5563] dark:border-[#2E2E32] dark:bg-[#141417] dark:text-[#D4D4D8]">
                        {advice.urgencyNote}
                      </p>
                    )}

                    {/* Possible Causes */}
                    {advice.possibleCauses?.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-[#1A1A1A] dark:text-white">
                          Possible Causes (requires workshop inspection)
                        </p>
                        <ul className="mt-2 space-y-1.5">
                          {advice.possibleCauses.map((cause, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-xs text-[#4B5563] dark:text-[#D4D4D8]"
                            >
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#008060]" />
                              <span>{cause}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Follow-up Questions */}
                    {advice.followUpQuestions?.length > 0 && (
                      <div className="border-t border-[#F1F2F4] pt-4 dark:border-[#2E2E32]">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-[#1A1A1A] dark:text-white">
                          <HelpCircle className="h-3.5 w-3.5 text-[#008060]" />
                          Helpful Follow-up Questions
                        </p>
                        <ul className="mt-1.5 list-disc pl-5 space-y-1 text-xs text-[#616161] dark:text-[#A1A1AA]">
                          {advice.followUpQuestions.map((q, i) => (
                            <li key={i}>{q}</li>
                          ))}
                        </ul>

                        <form
                          onSubmit={handleFollowUpSubmit}
                          className="mt-3 flex gap-2"
                        >
                          <Input
                            placeholder="Answer follow-up questions to refine advice..."
                            value={followUpAnswer}
                            onChange={(e) => setFollowUpAnswer(e.target.value)}
                            className="h-8 text-xs"
                          />
                          <Button
                            type="submit"
                            size="sm"
                            variant="outline"
                            disabled={analyzing}
                          >
                            <Send className="h-3.5 w-3.5" />
                            Refine
                          </Button>
                        </form>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Recommended Service & Continue to Booking */}
                <Card className="border-[#A7F3D0] dark:border-[#065F46]">
                  <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-[#008060]">
                        {advice.recommendedCategory}
                      </span>
                      <h3 className="flex items-center gap-2 text-base font-semibold text-[#1A1A1A] dark:text-white">
                        <Wrench className="h-4 w-4 text-[#008060]" />
                        {advice.recommendedService}
                      </h3>
                      <p className="text-xs text-[#616161] dark:text-[#A1A1AA]">
                        {advice.recommendedNextStep}
                      </p>
                    </div>
                    <Button
                      variant="primary"
                      className="shrink-0"
                      onClick={handleContinueToBooking}
                    >
                      Continue to Booking
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
