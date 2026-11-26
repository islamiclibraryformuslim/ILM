import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "gold" | "onDark";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  children: ReactNode;
}

const variants: Record<Variant, string> = {
  primary: "bg-brand-primary text-brand-surface shadow-card hover:bg-brand-primary-dark hover:shadow-floating",
  secondary: "border border-brand-line bg-brand-surface text-brand-forest shadow-card hover:border-brand-primary hover:bg-state-hover hover:shadow-floating",
  ghost: "text-brand-forest shadow-none hover:bg-state-hover",
  gold: "bg-brand-gold text-brand-forest shadow-card hover:bg-brand-ivory hover:shadow-floating",
  onDark: "border border-brand-surface/30 bg-transparent text-brand-surface shadow-none hover:bg-brand-surface/10",
};

const sizes: Record<"sm" | "md" | "lg", string> = {
  sm: "px-100 py-75 text-button-sm",
  md: "px-100 py-75 text-button-md",
  lg: "px-200 py-75 text-button-lg",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  className = "",
  children,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`interactive inline-flex items-center justify-center gap-100 rounded-md disabled:cursor-not-allowed disabled:bg-state-disabled disabled:text-brand-surface ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span className="h-200 w-200 animate-pulse rounded-full bg-current opacity-40" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
