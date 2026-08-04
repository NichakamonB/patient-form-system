const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = parseInt(process.env.PORT, 10) || 3000;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// In-memory store for patient data
const patients = new Map();
// Map socket.id -> patientId
const socketToPatient = new Map();
// Track inactivity timers
const inactivityTimers = new Map();

const INACTIVITY_TIMEOUT = 30000; // 30 seconds

app.prepare().then(() => {
  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    const { role } = socket.handshake.query;
    console.log(`[Server] ${role} connected: ${socket.id}`);

    if (role === "patient") {
      handlePatientConnection(socket, io);
    } else if (role === "staff") {
      handleStaffConnection(socket, io);
    }

    socket.on("disconnect", () => {
      console.log(`[Server] ${role} disconnected: ${socket.id}`);

      if (role === "patient") {
        handlePatientDisconnect(socket, io);
      }
    });
  });

  server.listen(port, () => {
    console.log(`\n  ▲ Patient Form System`);
    console.log(`  - Local:  http://${hostname}:${port}`);
    console.log(`  - Patient Form: http://${hostname}:${port}/patient`);
    console.log(`  - Staff View:   http://${hostname}:${port}/staff\n`);
  });
});

function handlePatientConnection(socket, io) {
  // Generate a unique patient ID
  const patientId = `PAT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

  socketToPatient.set(socket.id, patientId);

  // Initialize patient data
  patients.set(patientId, {
    id: patientId,
    socketId: socket.id,
    formData: {},
    status: "active",
    connectedAt: new Date().toISOString(),
    lastActivity: new Date().toISOString(),
    completion: 0,
  });

  // Send the patient their assigned ID
  socket.emit("assigned:id", patientId);

  // Notify all staff members about new patient
  io.emit("patient:new", patients.get(patientId));

  // Handle form updates (real-time as patient types)
  socket.on("patient:update", (data) => {
    const patient = patients.get(patientId);
    if (!patient) return;

    // Clear existing inactivity timer
    clearInactivityTimer(patientId);

    // Update patient data
    patient.formData = data.formData || patient.formData;
    patient.status = "active";
    patient.lastActivity = new Date().toISOString();
    patient.completion = data.completion || 0;

    patients.set(patientId, patient);

    // Broadcast to all clients (including staff)
    io.emit("patient:updated", patient);

    // Set inactivity timer
    setInactivityTimer(patientId, io);
  });

  // Handle form submission
  socket.on("patient:submit", (data) => {
    const patient = patients.get(patientId);
    if (!patient) return;

    clearInactivityTimer(patientId);

    patient.formData = data.formData;
    patient.status = "submitted";
    patient.submittedAt = new Date().toISOString();
    patient.completion = 100;

    patients.set(patientId, patient);

    // Broadcast to all clients
    io.emit("patient:updated", patient);

    console.log(`[Server] Patient ${patientId} submitted form`);
  });
}

function handleStaffConnection(socket, io) {
  // Send all current patients to the newly connected staff member
  const allPatients = Array.from(patients.values());
  socket.emit("patients:list", allPatients);
  console.log(`[Server] Sent ${allPatients.length} patients to staff ${socket.id}`);
}

function handlePatientDisconnect(socket, io) {
  const patientId = socketToPatient.get(socket.id);
  if (!patientId) return;

  clearInactivityTimer(patientId);

  const patient = patients.get(patientId);
  if (patient && patient.status !== "submitted") {
    patient.status = "disconnected";
    patient.disconnectedAt = new Date().toISOString();
    patients.set(patientId, patient);
    io.emit("patient:updated", patient);
  }

  socketToPatient.delete(socket.id);
}

function setInactivityTimer(patientId, io) {
  const timer = setTimeout(() => {
    const patient = patients.get(patientId);
    if (patient && patient.status === "active") {
      patient.status = "inactive";
      patients.set(patientId, patient);
      io.emit("patient:updated", patient);
      console.log(`[Server] Patient ${patientId} is now inactive`);
    }
  }, INACTIVITY_TIMEOUT);

  inactivityTimers.set(patientId, timer);
}

function clearInactivityTimer(patientId) {
  const timer = inactivityTimers.get(patientId);
  if (timer) {
    clearTimeout(timer);
    inactivityTimers.delete(patientId);
  }
}
