import type { ReactNode } from "react";

/* One look for every empty page: a small illustrated scene, a few warm words and one clear button.
   The scenes come from app/components/promo/scenes.tsx. */
export default function EmptyState({
  scene,
  title,
  text,
  action,
}: {
  scene: ReactNode;
  title?: string;
  text: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <section className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)]">
      <div className="relative h-40 w-full overflow-hidden">
        {scene}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10"
          style={{ background: "linear-gradient(to bottom, transparent, var(--card))" }}
        />
      </div>

      <div className="px-5 pb-5 pt-1 text-center">
        {title && <h2 className="text-lg font-bold">{title}</h2>}
        <p className={`${title ? "mt-1" : ""} text-sm leading-relaxed text-[var(--muted)]`}>{text}</p>

        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className="mt-4 w-full rounded-full bg-[var(--primary)] py-3 text-sm font-bold text-white active:scale-[0.99]"
          >
            {action.label}
          </button>
        )}
      </div>
    </section>
  );
}
