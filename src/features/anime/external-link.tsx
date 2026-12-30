import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      className="inline-flex h-10 items-center gap-1 rounded-full bg-white/80 px-4 text-[13px] font-medium transition-colors hover:bg-white hover:text-accent"
      href={href}
      target="_blank"
      rel="noreferrer"
    >
      {children}
      <ArrowUpRight size={13} />
    </a>
  );
}
