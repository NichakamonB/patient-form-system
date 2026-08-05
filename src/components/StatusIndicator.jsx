"use client";

/**
 * Status indicator component showing patient activity status
 */
export default function StatusIndicator({ status, size = "md" }) {
  const statusConfig = {
    active: {
      color: "bg-emerald-500",
      ring: "ring-emerald-200",
      text: "Active",
      textColor: "text-emerald-700",
      bgColor: "bg-emerald-50",
      pulse: true,
    },
    submitted: {
      color: "bg-sky-500",
      ring: "ring-sky-200",
      text: "Submitted",
      textColor: "text-sky-700",
      bgColor: "bg-sky-50",
      pulse: false,
    },
    inactive: {
      color: "bg-slate-400",
      ring: "ring-slate-200",
      text: "Inactive",
      textColor: "text-slate-600",
      bgColor: "bg-slate-100",
      pulse: false,
    },
    disconnected: {
      color: "bg-rose-500",
      ring: "ring-rose-200",
      text: "Disconnected",
      textColor: "text-rose-700",
      bgColor: "bg-rose-50",
      pulse: false,
    },
  };

  const config = statusConfig[status] || statusConfig.inactive;

  const sizeClasses = {
    sm: { dot: "w-2 h-2", text: "text-xs", padding: "px-2 py-0.5" },
    md: { dot: "w-2.5 h-2.5", text: "text-xs", padding: "px-2.5 py-1" },
    lg: { dot: "w-3 h-3", text: "text-sm", padding: "px-3 py-1.5" },
  };

  const s = sizeClasses[size] || sizeClasses.md;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ${s.padding} ${config.bgColor} ${config.textColor} ${s.text} font-medium ring-1 ${config.ring}`}
    >
      <span className="relative flex">
        <span className={`${s.dot} rounded-full ${config.color}`} />
        {config.pulse && (
          <span
            className={`absolute inset-0 ${s.dot} rounded-full ${config.color} animate-ping opacity-75`}
          />
        )}
      </span>
      {config.text}
    </span>
  );
}
