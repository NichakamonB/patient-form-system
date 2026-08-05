"use client";

import { useState } from "react";
import StatusIndicator from "./StatusIndicator";

import { useLanguage } from "@/context/LanguageContext";

export default function PatientCard({ patient }) {
  const [expanded, setExpanded] = useState(false);
  const { t } = useLanguage();
  const { formData = {}, status, id, connectedAt, completion = 0 } = patient;

  const FIELD_LABELS = {
    firstName: t("firstName"),
    middleName: t("middleName"),
    lastName: t("lastName"),
    dateOfBirth: t("dob"),
    gender: t("gender"),
    phoneNumber: t("phone"),
    email: t("email"),
    address: t("address"),
    preferredLanguage: t("prefLanguage"),
    nationality: t("nationality"),
    emergencyContactName: t("emergencyName"),
    emergencyContactRelationship: t("emergencyRelationship"),
    religion: t("religion"),
  };

  const displayName =
    [formData.firstName, formData.middleName, formData.lastName]
      .filter(Boolean)
      .join(" ") || t("noPatientsTitle");

  const filledFields = Object.entries(formData).filter(
    ([, v]) => v && v.trim() !== ""
  );
  const totalFields = Object.keys(FIELD_LABELS).length;

  const formatTime = (isoString) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const renderGenderValue = (val) => {
    if (val === "male") return t("male");
    if (val === "female") return t("female");
    if (val === "other") return t("other");
    if (val === "prefer-not-to-say") return t("preferNotToSay");
    return val;
  };

  return (
    <div
      className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
        status === "active"
          ? "border-emerald-200 bg-emerald-50/50 shadow-sm shadow-emerald-100"
          : status === "submitted"
          ? "border-sky-200 bg-sky-50/50"
          : status === "disconnected"
          ? "border-rose-200 bg-rose-50/50"
          : "border-slate-200 bg-white"
      }`}
    >
      {/* Card Header */}
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3 min-w-0">
          {/* Avatar */}
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 font-semibold text-sm ${
              status === "submitted"
                ? "bg-sky-100 text-sky-700"
                : status === "active"
                ? "bg-emerald-100 text-emerald-700"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {formData.firstName ? formData.firstName[0].toUpperCase() : "?"}
          </div>

          <div className="min-w-0">
            <h3 className="text-slate-800 font-medium truncate">{displayName}</h3>
            <div className="flex items-center gap-2 text-xs text-slate-400 truncate">
              <span className="truncate">{id}</span>
              <span>•</span>
              <span>{formatTime(connectedAt)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <StatusIndicator status={status} size="sm" />

          {/* Completion Ring */}
          <div className="relative w-10 h-10">
            <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r="15"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-slate-100"
              />
              <circle
                cx="18"
                cy="18"
                r="15"
                fill="none"
                strokeWidth="2"
                strokeDasharray={`${completion * 0.942} 100`}
                strokeLinecap="round"
                className={`transition-all duration-500 ${
                  completion === 100
                    ? "text-sky-500"
                    : completion > 50
                    ? "text-teal-500"
                    : "text-indigo-500"
                }`}
                stroke="currentColor"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-slate-500">
              {completion}%
            </span>
          </div>

          {/* Expand/Collapse Arrow */}
          <svg
            className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${
              expanded ? "rotate-180" : ""
            }`}
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.5 8.25l-7.5 7.5-7.5-7.5"
            />
          </svg>
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="border-t border-slate-200 p-4 animate-slide-down">
          {filledFields.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-4">
              {t("noDataYet")}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.entries(FIELD_LABELS).map(([key, label]) => {
                const value = formData[key];
                if (!value || value.trim() === "") return null;

                return (
                  <div
                    key={key}
                    className="rounded-xl bg-slate-50 px-3 py-2.5 space-y-0.5"
                  >
                    <dt className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                      {label}
                    </dt>
                    <dd className="text-sm text-slate-800 break-words">
                      {key === "gender" ? renderGenderValue(value) : value}
                    </dd>
                  </div>
                );
              })}
            </div>
          )}

          {/* Footer Info */}
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
            <span>
              {filledFields.length}/{totalFields} {t("fieldsFilled")}
            </span>
            {patient.submittedAt && (
              <span className="text-sky-600">
                {t("submittedAt")} {formatTime(patient.submittedAt)}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
