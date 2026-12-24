import { cn } from "@/lib/cn";

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline font-sans text-paper", className)}>
      <span className="font-medium leading-none tracking-tight">D</span>
      <span className="wordmark-rest leading-none tracking-tight">.oltre</span>
    </span>
  );
}
