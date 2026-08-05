"use client";

/**
 * Reusable form field component with validation support
 */
export default function FormField({
  id,
  label,
  type = "text",
  value,
  onChange,
  error,
  required = false,
  placeholder,
  options = [],
  rows = 3,
  disabled = false,
}) {
  const baseInputClasses = `
    w-full px-4 py-3 rounded-xl border bg-[#F8FAFC]
    text-slate-800 placeholder-slate-400
    transition-all duration-300 ease-out
    focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 focus:bg-white
    hover:border-slate-300
    disabled:opacity-50 disabled:cursor-not-allowed
    ${error ? "border-rose-400 ring-1 ring-rose-400/30" : "border-slate-200"}
  `;

  const renderInput = () => {
    if (type === "select") {
      return (
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${baseInputClasses} appearance-none cursor-pointer`}
          required={required}
          disabled={disabled}
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2394a3b8' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right 12px center",
          }}
        >
          <option value="" className="bg-white text-slate-400">
            {placeholder || `Select ${label}`}
          </option>
          {options.map((opt) => (
            <option
              key={typeof opt === "string" ? opt : opt.value}
              value={typeof opt === "string" ? opt : opt.value}
              className="bg-white text-slate-800"
            >
              {typeof opt === "string" ? opt : opt.label}
            </option>
          ))}
        </select>
      );
    }

    if (type === "textarea") {
      return (
        <textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          className={`${baseInputClasses} resize-none`}
          required={required}
          disabled={disabled}
        />
      );
    }

    return (
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={baseInputClasses}
        required={required}
        disabled={disabled}
      />
    );
  };

  return (
    <div className="group space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-slate-600 transition-colors group-focus-within:text-teal-600"
      >
        {label}
        {required && <span className="text-rose-500 ml-1">*</span>}
        {!required && (
          <span className="text-slate-400 ml-1 text-xs font-normal">
            (optional)
          </span>
        )}
      </label>
      {renderInput()}
      {error && (
        <p className="text-rose-500 text-xs mt-1 flex items-center gap-1 animate-slide-in">
          <svg
            className="w-3.5 h-3.5 flex-shrink-0"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
              clipRule="evenodd"
            />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
