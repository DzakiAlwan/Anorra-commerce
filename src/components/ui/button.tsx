import type { ComponentProps } from "react";

type ButtonProps = ComponentProps<"button"> & {
  variant?: "primary" | "secondary";
};

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  const base =
    "inline-flex items-center justify-center rounded-full border px-3 py-2 text-[11px] font-semibold uppercase tracking-wider transition-colors disabled:pointer-events-none disabled:opacity-50";
  const appearance =
    variant === "primary"
      ? "border-primary bg-primary text-white hover:bg-transparent hover:text-primary"
      : "border-line bg-white text-ink hover:border-primary hover:text-primary";

  return <button className={`${base} ${appearance} ${className}`} {...props} />;
}
