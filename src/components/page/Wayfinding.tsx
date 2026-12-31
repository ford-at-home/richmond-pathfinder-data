import { Link } from "@tanstack/react-router";

export type Crumb = { label: string; to: "/" | "/routes" | "/research" };

/** Every evidence page sits one step under the evidence index. */
export const EVIDENCE_TRAIL: Crumb[] = [{ label: "Evidence", to: "/research" }];

/** Where this page sits, as links back up. The page's own title is the h1 below it. */
export function Trail({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="You are here" className="eyebrow">
      <ol className="flex flex-wrap items-center gap-x-2">
        {crumbs.map((c) => (
          <li key={c.label} className="flex items-center gap-x-2">
            <Link to={c.to} className="inline-block py-1 text-inherit hover:text-foreground">
              {c.label}
            </Link>
            <span aria-hidden="true">/</span>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The sections of a long page, in reading order, as jumps. */
export function OnThisPage({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav aria-label="On this page" className="mt-8 max-w-2xl border-t border-border pt-4">
      <p className="label-sm">On this page</p>
      <ol className="mt-1 flex flex-wrap gap-x-5 text-sm">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className="inline-block py-1.5 text-foreground">
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
