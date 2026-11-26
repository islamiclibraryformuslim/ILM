import type { InputHTMLAttributes, ReactNode } from "react";

export function FormField({
  id,
  label,
  hint,
  className = "",
  ...inputProps
}: InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-body-4 text-brand-forest">
        {label}
      </label>
      <input
        id={id}
        {...inputProps}
        className={`interactive mt-100 w-full rounded-lg border border-brand-line bg-brand-ivory px-200 py-100 text-body-3 text-brand-charcoal placeholder:text-brand-muted hover:border-brand-primary focus:border-brand-primary ${className}`}
      />
      {hint ? <p className="mt-100 text-caption-2 text-brand-muted">{hint}</p> : null}
    </div>
  );
}

export function FormMessage({
  tone = "error",
  children,
}: {
  tone?: "error" | "success";
  children: ReactNode;
}) {
  const styles =
    tone === "success"
      ? "border-brand-primary bg-state-hover text-brand-primary-dark"
      : "border-state-error bg-state-error-surface text-state-error";

  return (
    <p role={tone === "error" ? "alert" : "status"} className={`rounded-lg border px-200 py-100 text-body-6 ${styles}`}>
      {children}
    </p>
  );
}
