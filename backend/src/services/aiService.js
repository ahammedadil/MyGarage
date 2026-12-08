import { GoogleGenAI } from "@google/genai";

const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const AI_TIMEOUT_MS = 25000;

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error(
      "AI service is not configured (GEMINI_API_KEY missing)"
    );
    err.statusCode = 503;
    throw err;
  }
  return new GoogleGenAI({ apiKey });
}

async function generateWithTimeout(params) {
  const ai = getClient();
  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => {
      const err = new Error("AI request timed out. Please try again.");
      err.statusCode = 504;
      reject(err);
    }, AI_TIMEOUT_MS);
  });

  return Promise.race([ai.models.generateContent(params), timeoutPromise]);
}

function parseJsonResponse(text) {
  const cleaned = (text || "")
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

export async function runServiceAdvisor({
  vehicle,
  problemDescription,
  followUpHistory = [],
  activeServices = []
}) {
  const catalogList = activeServices
    .map((s) => `- [${s.category}] ${s.name}`)
    .join("\n");

  const historyText =
    Array.isArray(followUpHistory) && followUpHistory.length > 0
      ? followUpHistory
          .slice(-6)
          .map((m) => `${m.role === "user" ? "Customer" : "Advisor"}: ${m.text}`)
          .join("\n")
      : "None";

  const prompt = `You are the MyGarage AI Vehicle Service Advisor.
A customer has selected their registered vehicle and described a problem.

Vehicle details:
- Make: ${vehicle.make}
- Model: ${vehicle.model}
- Year: ${vehicle.year}
- Fuel Type: ${vehicle.fuelType}

Customer reported problem:
"${problemDescription}"

Follow-up conversation so far:
${historyText}

Available active services at this workshop:
${catalogList}

Rules:
1. Never claim a confirmed diagnosis; frame causes as "possible causes" that require workshop inspection.
2. Choose "recommendedService" and "recommendedCategory" strictly from the available active services list above (pick the closest match).
3. Ask 2-3 practical follow-up questions to help clarify the issue.
4. Assess urgency honestly as "low", "moderate", or "urgent" (use "urgent" for safety risks like brake failure, overheating, fuel/oil leaks, or steering loss).
5. Return ONLY valid JSON with this exact schema:
{
  "symptomSummary": "1-2 sentence plain-English summary of the reported symptom",
  "possibleCauses": ["cause 1", "cause 2", "cause 3"],
  "followUpQuestions": ["question 1", "question 2"],
  "urgency": "low" | "moderate" | "urgent",
  "urgencyNote": "brief explanation of why this urgency level applies",
  "recommendedCategory": "exact category from catalog",
  "recommendedService": "exact service name from catalog",
  "recommendedNextStep": "clear next step for the customer",
  "suggestedBookingNotes": "concise technician-ready notes summarizing vehicle, symptom, and follow-up details"
}`;

  const response = await generateWithTimeout({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0.3
    }
  });

  const parsed = parseJsonResponse(response.text);

  // Ensure recommendedService exists in active catalog
  const matched = activeServices.find(
    (s) => s.name.toLowerCase() === (parsed.recommendedService || "").toLowerCase()
  );

  return {
    symptomSummary: parsed.symptomSummary || problemDescription,
    possibleCauses: Array.isArray(parsed.possibleCauses)
      ? parsed.possibleCauses.slice(0, 4)
      : [],
    followUpQuestions: Array.isArray(parsed.followUpQuestions)
      ? parsed.followUpQuestions.slice(0, 4)
      : [],
    urgency: ["low", "moderate", "urgent"].includes(parsed.urgency)
      ? parsed.urgency
      : "moderate",
    urgencyNote: parsed.urgencyNote || "",
    recommendedCategory:
      matched?.category || parsed.recommendedCategory || activeServices[0]?.category || "General Maintenance",
    recommendedService:
      matched?.name || parsed.recommendedService || activeServices[0]?.name || "General vehicle inspection",
    recommendedNextStep:
      parsed.recommendedNextStep ||
      "Book a workshop inspection so a mechanic can examine your vehicle in person.",
    suggestedBookingNotes:
      parsed.suggestedBookingNotes ||
      `Reported issue: ${problemDescription}`
  };
}

export async function runMaintenanceRecommendations({
  vehicles = [],
  bookings = [],
  activeServices = [],
  mileage = "",
  lastServiceDate = ""
}) {
  const vehicleSummary = vehicles
    .map(
      (v) =>
        `- ${v.make} ${v.model} (${v.year}, ${v.fuelType}, Plate: ${v.registrationNumber})`
    )
    .join("\n");

  const historySummary =
    bookings.length > 0
      ? bookings
          .slice(0, 10)
          .map(
            (b) =>
              `- ${b.serviceType} on ${new Date(b.bookingDate).toISOString().split("T")[0]} (Status: ${b.status})`
          )
          .join("\n")
      : "No previous service bookings recorded.";

  const catalogList = activeServices
    .map((s) => `- [${s.category}] ${s.name}`)
    .join("\n");

  const prompt = `You are the MyGarage AI Maintenance Planner.
Generate practical maintenance recommendations based ONLY on the customer's registered vehicles and actual booking history below.

Registered Vehicles:
${vehicleSummary || "None"}

Service History in MyGarage:
${historySummary}

Customer-provided extra info:
- Current Mileage: ${mileage ? `${mileage} km` : "Not provided"}
- Last Service Date: ${lastServiceDate || "Not provided"}

Active Workshop Services:
${catalogList}

Rules:
1. Never invent mileage, past service dates, or prices.
2. If mileage or last service date is "Not provided", include them in "missingInfo" so the app asks the customer.
3. Recommend 2-4 relevant periodic or preventive services strictly from the Active Workshop Services list.
4. Return ONLY valid JSON:
{
  "summary": "1-2 sentence overview based on available data",
  "missingInfo": ["string"],
  "recommendations": [
    {
      "serviceName": "exact service name from catalog",
      "category": "exact category from catalog",
      "reason": "why this is recommended based on vehicle/history",
      "priority": "low" | "medium" | "high"
    }
  ]
}`;

  const response = await generateWithTimeout({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0.3
    }
  });

  const parsed = parseJsonResponse(response.text);
  return {
    summary: parsed.summary || "Maintenance recommendations based on your garage.",
    missingInfo: Array.isArray(parsed.missingInfo) ? parsed.missingInfo : [],
    recommendations: Array.isArray(parsed.recommendations)
      ? parsed.recommendations.slice(0, 5)
      : []
  };
}

export async function runServiceChat({
  message,
  history = [],
  activeServices = [],
  userBookings = [],
  userRole = "customer"
}) {
  const catalogText = activeServices
    .map((s) => `- [${s.category}] ${s.name}${s.description ? `: ${s.description}` : ""}`)
    .join("\n");

  const bookingText =
    userRole === "customer" && userBookings.length > 0
      ? userBookings
          .slice(0, 6)
          .map(
            (b) =>
              `- ${b.serviceType} for ${b.vehicle?.make || ""} ${b.vehicle?.model || ""} on ${new Date(b.bookingDate).toISOString().split("T")[0]} -> Status: ${b.status}`
          )
          .join("\n")
      : "No booking records available for this query.";

  const convText =
    Array.isArray(history) && history.length > 0
      ? history
          .slice(-6)
          .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.text}`)
          .join("\n")
      : "None";

  const prompt = `You are the MyGarage AI Service Assistant.
Answer the user's question accurately using ONLY the workshop catalog and booking data below.

Active Workshop Services:
${catalogText}

User's Recent Bookings:
${bookingText}

Booking & Cancellation Rules:
- Customers register vehicles in My Vehicles, submit booking requests on Bookings (or via AI Service Advisor), and track progress (Requested -> Confirmed -> Service Started -> Ready for Pickup).
- Customers can cancel bookings only while status is "pending".
- Service pricing, exact slot availability, and workshop opening hours are NOT stored in this system. If asked about prices, hours, or open slots, clearly state that this information is not available here and advise contacting the workshop directly.

Recent Conversation:
${convText}

User Question:
"${message}"

Keep the answer concise, helpful, and honest (2-4 sentences or short bullet points).`;

  const response = await generateWithTimeout({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      temperature: 0.3
    }
  });

  return (response.text || "").trim();
}

export async function runAdminAssistant({ question, metrics }) {
  const prompt = `You are the MyGarage AI Workshop Admin Assistant.
Answer the administrator's question strictly using the REAL MongoDB workshop metrics provided below.
Do NOT invent any numbers, names, bookings, or records that are not in the JSON data.

Workshop Live Metrics:
${JSON.stringify(metrics, null, 2)}

Admin Question:
"${question}"

Provide a clear, concise, factual answer referencing the exact counts and records from the metrics above.`;

  const response = await generateWithTimeout({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      temperature: 0.2
    }
  });

  return (response.text || "").trim();
}
