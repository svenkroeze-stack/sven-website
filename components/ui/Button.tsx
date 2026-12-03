import { cn } from "@/lib/utils";

export function Button({ href, children, variant = "primary" }: { href: string; children: React.ReactNode; variant?: "primary" | "ghost" }) {
  return (
    <a
      href={href}
      className={cn(
        "group inline-flex h-11 items-center justify-center gap-2.5 rounded-full px-6 text-sm font-medium transition duration-300 hover:-translate-y-0.5",
        variant === "primary"
          ? "bg-volt text-white hover:shadow-[0_10px_36px_-12px_var(--color-volt)]"
          : "border border-line bg-white/[0.03] text-snow backdrop-blur hover:border-ice/40 hover:bg-white/[0.07]",
      )}
    >
      {children}
    </a>
  );
}
