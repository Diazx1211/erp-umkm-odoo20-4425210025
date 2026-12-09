import { Store } from "lucide-react";
export function Brand({ compact = false }: { compact?: boolean }) {
  return <div className="flex min-w-0 items-center gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm"><Store className="size-6" /></span>{!compact && <div className="min-w-0"><p className="truncate text-sm font-bold">BAKTI JAYA</p><p className="mt-0.5 text-[10px] leading-relaxed opacity-65">Sistem ERP Terpadu untuk UMKM</p></div>}</div>;
}
