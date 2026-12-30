import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function PageHeader({
  title,
  children,
  back,
}: {
  title: string;
  children?: React.ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="mb-7">
      {back && (
        <Link href={back.href} className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-[14px] font-medium text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden /> {back.label}
        </Link>
      )}
      <h1 className="text-[28px] font-bold leading-tight tracking-tight sm:text-[34px]">{title}</h1>
      {children && <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-muted">{children}</p>}
    </header>
  );
}
