"use client";

import StaffDashboard from "@/components/StaffDashboard";

export default function StaffPage() {
  return (
    <main className="flex-1 overflow-x-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 overflow-hidden">
        <StaffDashboard />
      </div>
    </main>
  );
}
