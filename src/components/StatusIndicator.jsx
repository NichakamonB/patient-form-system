"use client";

/**
 * Status indicator component showing patient activity status
 */
export default function StatusIndicator({ status, size = "md" }) {
  const statusConfig = {
    active: {
      color: "bg-emerald-500",
      ring: "ring-emerald-500/30",
      text: "Active",
      textColor: "text-emerald-400",
      bgColor: "bg-emerald-500/10",
      pulse: true,
    },
    submitted: {
      color: "bg-blue-500",
      ring: "ring-blue-500/30",
      text: "Submitted",
      textColor: "text-blue-400",
      bgColor: "bg-blue-500/10",
      pulse: false,
    },
    inactive: {
      color: "bg-gray-500",
      ring: "ring-gray-500/30",
      text: "Inactive",
      textColor: "text-gray-400",
      bgColor: "bg-gray-500/10",
      pulse: false,
    },
    disconnected: {
      color: "bg-red-500",
      ring: "ring-red-500/30",
      text: "Disconnected",
      textColor: "text-red-400",
      bgColor: "bg-red-500/10",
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
