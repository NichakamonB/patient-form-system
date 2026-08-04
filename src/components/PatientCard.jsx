"use client";

import { useState } from "react";
import StatusIndicator from "./StatusIndicator";

const FIELD_LABELS = {
  firstName: "First Name",
  middleName: "Middle Name",
  lastName: "Last Name",
  dateOfBirth: "Date of Birth",
  gender: "Gender",
  phoneNumber: "Phone Number",
  email: "Email",
  address: "Address",
  preferredLanguage: "Preferred Language",
  nationality: "Nationality",
  emergencyContactName: "Emergency Contact",
  emergencyContactRelationship: "Relationship",
  religion: "Religion",
};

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
          ? "border-emerald-500/30 bg-emerald-500/5 shadow-lg shadow-emerald-500/5"
          : status === "submitted"
          ? "border-blue-500/30 bg-blue-500/5"
          : status === "disconnected"
          ? "border-red-500/20 bg-red-500/5"
          : "border-white/10 bg-white/[0.02]"
      }`}
    >
      {/* Card Header */}
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/5 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3 min-w-0">
          {/* Avatar */}
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 font-semibold text-sm ${
              status === "submitted"
                ? "bg-blue-500/20 text-blue-400"
                : status === "active"
                ? "bg-emerald-500/20 text-emerald-400"
                : "bg-gray-500/20 text-gray-400"
            }`}
          >
            {formData.firstName ? formData.firstName[0].toUpperCase() : "?"}
          </div>

          <div className="min-w-0">
            <h3 className="text-white font-medium truncate">{displayName}</h3>
            <div className="flex items-center gap-2 text-xs text-gray-500 truncate">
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
                className="text-white/5"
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
                    ? "text-blue-500"
                    : completion > 50
                    ? "text-indigo-500"
                    : "text-violet-500"
                }`}
                stroke="currentColor"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-gray-400">
              {completion}%
            </span>
          </div>

          {/* Expand/Collapse Arrow */}
          <svg
            className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${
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
        <div className="border-t border-white/10 p-4 animate-slide-down">
          {filledFields.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-4">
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
                    className="rounded-xl bg-white/5 px-3 py-2.5 space-y-0.5"
                  >
                    <dt className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">
                      {label}
                    </dt>
                    <dd className="text-sm text-white break-words">
                      {key === "gender" ? renderGenderValue(value) : value}
                    </dd>
                  </div>
                );
              })}
            </div>
          )}

          {/* Footer Info */}
          <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-gray-600">
            <span>
              {filledFields.length}/{totalFields} {t("fieldsFilled")}
            </span>
            {patient.submittedAt && (
              <span className="text-blue-400">
                {t("submittedAt")} {formatTime(patient.submittedAt)}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
