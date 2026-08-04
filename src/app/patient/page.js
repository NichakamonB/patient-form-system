"use client";

import PatientForm from "@/components/PatientForm";

export default function PatientPage() {
  return (
    <main className="flex-1">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <PatientForm />
      </div>
    </main>
  );
}
