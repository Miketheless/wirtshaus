import { cn } from "@/lib/cn";
import type { ButtonHTMLAttributes, PropsWithChildren } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";

type ButtonProps = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    loading?: boolean;
  }
>;

const baseStyles =
  "inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-amber-700 text-white hover:bg-amber-800 focus-visible:outline-amber-600 disabled:bg-amber-300",
  secondary:
    "bg-amber-50 text-amber-900 hover:bg-amber-100 focus-visible:outline-amber-600 border border-amber-200",
  ghost: "bg-transparent text-amber-900 hover:bg-amber-50 focus-visible:outline-amber-600",
};

export const Button = ({
  children,
  className,
  variant = "primary",
  loading,
  disabled,
  ...props
}: ButtonProps) => (
  <button
    className={cn(baseStyles, variantStyles[variant], className)}
    disabled={disabled || loading}
    {...props}
  >
    {loading && (
      <span
        aria-hidden="true"
        className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
      />
    )}
    {children}
  </button>
);
