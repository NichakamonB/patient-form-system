"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import FormField from "./FormField";
import {
  validateForm,
  getInitialFormData,
  getFormCompletion,
} from "@/lib/validation";
import { useSocket } from "@/hooks/useSocket";

const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
  { value: "prefer-not-to-say", label: "Prefer not to say" },
];

const LANGUAGE_OPTIONS = [
  "English",
  "Thai",
  "Mandarin",
  "Japanese",
  "Korean",
  "Spanish",
  "French",
  "German",
  "Arabic",
  "Hindi",
  "Portuguese",
  "Russian",
  "Other",
];

const NATIONALITY_OPTIONS = [
  "Thai",
  "American",
  "British",
  "Canadian",
  "Australian",
  "Chinese",
  "Japanese",
  "Korean",
  "Indian",
  "German",
  "French",
  "Other",
];

export default function PatientForm() {
  const [formData, setFormData] = useState(getInitialFormData());
  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const debounceRef = useRef(null);

  const { isConnected, patientId, emit } = useSocket({ role: "patient" });

  // Debounced emit to server
  const emitUpdate = useCallback(
    (newFormData) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        emit("patient:update", {
          formData: newFormData,
          completion: getFormCompletion(newFormData),
        });
      }, 300);
    },
    [emit]
  );

  // Handle field change
  const handleChange = useCallback(
    (field) => (value) => {
      if (isSubmitted) return;

      setFormData((prev) => {
        const newData = { ...prev, [field]: value };
        emitUpdate(newData);
        return newData;
      });

      // Clear error for this field when user starts typing
      if (errors[field]) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[field];
          return next;
        });
      }
    },
    [emitUpdate, errors, isSubmitted]
  );

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();

    const validationErrors = validateForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      // Scroll to first error
      const firstErrorField = Object.keys(validationErrors)[0];
      const el = document.getElementById(firstErrorField);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setIsSubmitting(true);

    // Simulate brief processing delay
    setTimeout(() => {
      emit("patient:submit", { formData });
      setIsSubmitted(true);
      setIsSubmitting(false);
    }, 800);
  };

  const completion = getFormCompletion(formData);

  if (isSubmitted) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/25">
          <svg
            className="w-10 h-10 text-white"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4.5 12.75l6 6 9-13.5"
            />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">
          Form Submitted Successfully!
        </h2>
        <p className="text-gray-400 text-center max-w-md">
          Thank you, {formData.firstName}. Your information has been recorded.
          A staff member will review your details shortly.
        </p>
        <div className="mt-4 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-gray-500 text-sm">
          Patient ID: {patientId}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
          Patient Registration
        </h1>
        <p className="text-gray-400 mt-2">
          Please fill in your personal details below. Fields marked with{" "}
          <span className="text-red-400">*</span> are required.
        </p>
      </div>

      {/* Connection & Progress Bar */}
      <div className="mb-6 space-y-3">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span
                className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  isConnected ? "bg-emerald-400 animate-ping" : "bg-red-400"
                }`}
              />
              <span
                className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                  isConnected ? "bg-emerald-500" : "bg-red-500"
                }`}
              />
            </span>
            <span className={isConnected ? "text-emerald-400" : "text-red-400"}>
              {isConnected ? "Connected" : "Disconnected"}
            </span>
          </div>
          <span className="text-gray-500">{completion}% complete</span>
        </div>
        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${completion}%` }}
          />
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-8" noValidate>
        {/* Personal Information */}
        <section>
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 text-sm font-bold">
              1
            </span>
            Personal Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField
              id="firstName"
              label="First Name"
              value={formData.firstName}
              onChange={handleChange("firstName")}
              error={errors.firstName}
              required
              placeholder="John"
            />
            <FormField
              id="middleName"
              label="Middle Name"
              value={formData.middleName}
              onChange={handleChange("middleName")}
              error={errors.middleName}
              placeholder="William"
            />
            <FormField
              id="lastName"
              label="Last Name"
              value={formData.lastName}
              onChange={handleChange("lastName")}
              error={errors.lastName}
              required
              placeholder="Doe"
            />
            <FormField
              id="dateOfBirth"
              label="Date of Birth"
              type="date"
              value={formData.dateOfBirth}
              onChange={handleChange("dateOfBirth")}
              error={errors.dateOfBirth}
              required
            />
            <FormField
              id="gender"
              label="Gender"
              type="select"
              value={formData.gender}
              onChange={handleChange("gender")}
              error={errors.gender}
              required
              options={GENDER_OPTIONS}
            />
            <FormField
              id="nationality"
              label="Nationality"
              type="select"
              value={formData.nationality}
              onChange={handleChange("nationality")}
              error={errors.nationality}
              required
              options={NATIONALITY_OPTIONS}
            />
          </div>
        </section>

        {/* Contact Information */}
        <section>
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-400 text-sm font-bold">
              2
            </span>
            Contact Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              id="phoneNumber"
              label="Phone Number"
              type="tel"
              value={formData.phoneNumber}
              onChange={handleChange("phoneNumber")}
              error={errors.phoneNumber}
              required
              placeholder="+66 812 345 678"
            />
            <FormField
              id="email"
              label="Email"
              type="email"
              value={formData.email}
              onChange={handleChange("email")}
              error={errors.email}
              required
              placeholder="john.doe@example.com"
            />
            <div className="sm:col-span-2">
              <FormField
                id="address"
                label="Address"
                type="textarea"
                value={formData.address}
                onChange={handleChange("address")}
                error={errors.address}
                required
                placeholder="123 Main St, City, Country"
                rows={3}
              />
            </div>
          </div>
        </section>

        {/* Preferences */}
        <section>
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 text-sm font-bold">
              3
            </span>
            Preferences
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              id="preferredLanguage"
              label="Preferred Language"
              type="select"
              value={formData.preferredLanguage}
              onChange={handleChange("preferredLanguage")}
              error={errors.preferredLanguage}
              required
              options={LANGUAGE_OPTIONS}
            />
            <FormField
              id="religion"
              label="Religion"
              value={formData.religion}
              onChange={handleChange("religion")}
              error={errors.religion}
              placeholder="e.g. Buddhism, Christianity"
            />
          </div>
        </section>

        {/* Emergency Contact */}
        <section>
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-pink-500/10 flex items-center justify-center text-pink-400 text-sm font-bold">
              4
            </span>
            Emergency Contact
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              id="emergencyContactName"
              label="Contact Name"
              value={formData.emergencyContactName}
              onChange={handleChange("emergencyContactName")}
              error={errors.emergencyContactName}
              placeholder="Jane Doe"
            />
            <FormField
              id="emergencyContactRelationship"
              label="Relationship"
              value={formData.emergencyContactRelationship}
              onChange={handleChange("emergencyContactRelationship")}
              error={errors.emergencyContactRelationship}
              placeholder="Spouse, Parent, Sibling..."
            />
          </div>
        </section>

        {/* Submit Button */}
        <div className="pt-4 border-t border-white/10">
          <button
            type="submit"
            disabled={isSubmitting || !isConnected}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 text-white font-semibold
              hover:from-indigo-600 hover:to-violet-700 hover:shadow-lg hover:shadow-indigo-500/25
              active:scale-[0.98] transition-all duration-200
              disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none
              flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <svg
                  className="animate-spin w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Submitting...
              </>
            ) : (
              <>
                Submit Registration
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
                  />
                </svg>
              </>
            )}
          </button>
          {!isConnected && (
            <p className="mt-2 text-sm text-red-400">
              ⚠️ Not connected to server. Please wait for connection...
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
