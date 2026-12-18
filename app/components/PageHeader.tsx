import type { ReactNode } from "react";

/* The top of every page: one bold title, one quiet line under it,
   and an optional button or two on the right. */
export default function PageHeader({
  title,
  sub,
  action,
  onTitleClick,
}: {
  title: string;
  sub?: string;
  action?: ReactNode;
  onTitleClick?: () => void;
}) {
  return (
    <header className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 onClick={onTitleClick} className="text-xl font-bold tracking-tight text-[var(--foreground)]">
          {title}
        </h1>
        {sub && <p className="mt-0.5 text-sm text-[var(--muted)]">{sub}</p>}
      </div>

      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </header>
  );
}

/* The round button used beside a title (add, back, learn...) */
export const headerButton =
  "flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--primary)] active:scale-95";
