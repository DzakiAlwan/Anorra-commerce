type BrandLogoProps = {
  tone?: "light" | "dark";
  className?: string;
};

export function BrandLogo({ tone = "dark", className = "" }: BrandLogoProps) {
  return (
    <span className={`inline-flex leading-none ${className}`}>
      <span
        className={`font-display text-2xl font-extrabold tracking-tight ${tone === "light" ? "text-white" : "text-ink"}`}
      >
        Anorra<span className="text-primary">Studio.</span>
      </span>
    </span>
  );
}
