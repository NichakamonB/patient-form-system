import Pusher from "pusher";

// Fallback configuration if env vars are missing
const APP_ID = process.env.PUSHER_APP_ID || "2183075";
const KEY = process.env.NEXT_PUBLIC_PUSHER_KEY || "188f0f306e588e66c9c7";
const SECRET = process.env.PUSHER_SECRET || "261f7ce8745726b539b7";
const CLUSTER = process.env.NEXT_PUBLIC_PUSHER_CLUSTER || "ap1";

const pusher = new Pusher({
  appId: APP_ID,
  key: KEY,
  secret: SECRET,
  cluster: CLUSTER,
  useTLS: true,
});

// Use global variable to store patients in memory across API calls (best-effort for serverless)
if (!global.patientsMap) {
  global.patientsMap = new Map();
}
const patients = global.patientsMap;

// Helper to set inactivity timer state (will mark inactive after 30s)
// Note: In stateless serverless, this is best-effort.
const INACTIVITY_TIMEOUT = 30000;

export async function GET() {
  const list = Array.from(patients.values());
  return new Response(JSON.stringify(list), {
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { event, patientId, formData, completion, status } = body;

    if (!patientId) {
      return new Response(JSON.stringify({ error: "Missing patientId" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    let patient = patients.get(patientId);

    if (event === "patient:update") {
      if (!patient) {
        // Create new patient record if it doesn't exist
        patient = {
          id: patientId,
          formData: formData || {},
          status: status || "active",
          connectedAt: new Date().toISOString(),
          lastActivity: new Date().toISOString(),
          completion: completion || 0,
        };
        patients.set(patientId, patient);
        // Broadcast new patient event
        await pusher.trigger("patient-channel", "patient:new", patient);
      } else {
        // Update existing patient record
        patient.formData = formData || patient.formData;
        // Reset to active if patient was inactive (they started typing again)
        patient.status = (patient.status === "inactive" || patient.status === "active") ? "active" : patient.status;
        patient.lastActivity = new Date().toISOString();
        patient.completion = completion !== undefined ? completion : patient.completion;
        patients.set(patientId, patient);
        // Broadcast update event
        await pusher.trigger("patient-channel", "patient:updated", patient);
      }
    } else if (event === "patient:submit") {
      if (!patient) {
        patient = {
          id: patientId,
          formData: formData || {},
          connectedAt: new Date().toISOString(),
        };
      }
      patient.formData = formData || patient.formData;
      patient.status = "submitted";
      patient.submittedAt = new Date().toISOString();
      patient.lastActivity = new Date().toISOString();
      patient.completion = 100;
      patients.set(patientId, patient);

      // Broadcast update event
      await pusher.trigger("patient-channel", "patient:updated", patient);
    } else if (event === "patient:disconnect") {
      if (patient) {
        patient.status = "disconnected";
        patient.lastActivity = new Date().toISOString();
        patients.set(patientId, patient);
        // Broadcast update event
        await pusher.trigger("patient-channel", "patient:updated", patient);
      }
    } else if (event === "patient:inactive") {
      if (patient && patient.status === "active") {
        patient.status = "inactive";
        patient.lastActivity = new Date().toISOString();
        patients.set(patientId, patient);
        // Broadcast update event
        await pusher.trigger("patient-channel", "patient:updated", patient);
      }
    }

    return new Response(JSON.stringify({ success: true, patient }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[Pusher API Route] Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
