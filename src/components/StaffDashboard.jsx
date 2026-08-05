"use client";

import { useState, useEffect, useCallback } from "react";
import PatientCard from "./PatientCard";
import StatusIndicator from "./StatusIndicator";
import { useSocket } from "@/hooks/useSocket";

import { useLanguage } from "@/context/LanguageContext";

export default function StaffDashboard() {
  const [patients, setPatients] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { isConnected, on } = useSocket({ role: "staff" });
  const { t } = useLanguage();

  // Listen for patient events
  useEffect(() => {
    const unsubList = on("patients:list", (patientList) => {
      setPatients(patientList);
    });

    const unsubNew = on("patient:new", (patient) => {
      setPatients((prev) => {
        // Avoid duplicates
        if (prev.find((p) => p.id === patient.id)) return prev;
        return [patient, ...prev];
      });
    });

    const unsubUpdate = on("patient:updated", (updatedPatient) => {
      setPatients((prev) =>
        prev.map((p) => (p.id === updatedPatient.id ? updatedPatient : p))
      );
    });

    return () => {
      unsubList();
      unsubNew();
      unsubUpdate();
    };
  }, [on]);

  // Count patients by status
  const counts = {
    all: patients.length,
    active: patients.filter((p) => p.status === "active").length,
    submitted: patients.filter((p) => p.status === "submitted").length,
    inactive: patients.filter((p) => p.status === "inactive").length,
    disconnected: patients.filter((p) => p.status === "disconnected").length,
  };

  // Filter patients
  const filteredPatients = patients
    .filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const name = [
          p.formData?.firstName,
          p.formData?.lastName,
          p.formData?.email,
          p.id,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return name.includes(q);
      }
      return true;
    })
    .sort((a, b) => {
      // Sort: active first, then submitted, then inactive, then disconnected
      const order = { active: 0, submitted: 1, inactive: 2, disconnected: 3 };
      return (order[a.status] ?? 4) - (order[b.status] ?? 4);
    });

  const filterButtons = [
    { key: "all", label: t("filterAll") },
    { key: "active", label: t("activePatients") },
    { key: "submitted", label: t("submittedPatients") },
    { key: "inactive", label: t("inactivePatients") },
  ];

  return (
    <div className="animate-fade-in overflow-hidden">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-teal-600 to-indigo-600 bg-clip-text text-transparent">
          {t("staffTitle")}
        </h1>
        <p className="text-slate-500 mt-2 text-sm sm:text-base">
          {t("staffSubtitle")}
        </p>
      </div>

      {/* Connection Status */}
      <div className="flex items-center gap-2 mb-6 text-sm">
        <span className="relative flex h-2.5 w-2.5">
          <span
            className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
              isConnected ? "bg-emerald-400 animate-ping" : "bg-rose-400"
            }`}
          />
          <span
            className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
              isConnected ? "bg-emerald-500" : "bg-rose-500"
            }`}
          />
        </span>
        <span className={isConnected ? "text-emerald-600" : "text-rose-600"}>
          {isConnected ? t("liveUpdates") : t("disconnected")}
        </span>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <StatCard
          label={t("totalPatients")}
          count={counts.all}
          gradient="from-teal-500 to-teal-600"
          icon={
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
              />
            </svg>
          }
        />
        <StatCard
          label={t("activePatients")}
          count={counts.active}
          gradient="from-emerald-500 to-emerald-600"
          icon={
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9.348 14.651a3.75 3.75 0 010-5.303m5.304 0a3.75 3.75 0 010 5.303m-7.425 2.122a6.75 6.75 0 010-9.546m9.546 0a6.75 6.75 0 010 9.546M5.106 18.894c-3.808-3.808-3.808-9.98 0-13.789m13.788 0c3.808 3.808 3.808 9.981 0 13.79M12 12h.008v.007H12V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
              />
            </svg>
          }
        />
        <StatCard
          label={t("submittedPatients")}
          count={counts.submitted}
          gradient="from-sky-500 to-sky-600"
          icon={
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          }
        />
        <StatCard
          label={t("inactivePatients")}
          count={counts.inactive}
          gradient="from-slate-400 to-slate-500"
          icon={
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          }
        />
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
            />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all"
          />
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-1 bg-slate-100 rounded-xl p-1 border border-slate-200 overflow-x-auto flex-shrink-0">
          {filterButtons.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setStatusFilter(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                statusFilter === key
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {label}
              <span className="ml-1 text-slate-400">
                {counts[key]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Patient List */}
      <div className="space-y-3">
        {filteredPatients.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-slate-400"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
                />
              </svg>
            </div>
            <h3 className="text-slate-600 font-medium mb-1">
              {patients.length === 0
                ? t("noPatientsTitle")
                : t("noMatchingTitle")}
            </h3>
            <p className="text-slate-400 text-sm">
              {patients.length === 0
                ? t("noPatientsDesc")
                : t("noMatchingDesc")}
            </p>
          </div>
        ) : (
          filteredPatients.map((patient) => (
            <PatientCard key={patient.id} patient={patient} />
          ))
        )}
      </div>
    </div>
  );
}

function StatCard({ label, count, gradient, icon }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 hover:shadow-md hover:border-slate-300 transition-all duration-200">
      <div className="flex items-center justify-between mb-2">
        <div
          className={`w-9 h-9 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center text-white shadow-lg opacity-90`}
        >
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold text-slate-800">{count}</p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
    </div>
  );
}
