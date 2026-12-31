import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SITE_ORIGIN, siteConfig } from "@/config/site";

function NotFoundComponent() {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-8 pb-20 pt-10 md:pt-14">
      <h1 className="page-title">There is no page at this address</h1>
      <p className="mt-5 section-lead max-w-[66ch]">
        The link may be old, or the address may have a typing mistake. These pages hold most of what
        the site has.
      </p>
      <ul className="mt-8 max-w-2xl border-t border-border text-sm">
        {[
          { to: "/", label: "Find your job", note: "Look up the job you have now." },
          {
            to: "/routes",
            label: "Tested routes",
            note: "Moves out of shrinking jobs, tested against hiring and starting pay.",
          },
          { to: "/research", label: "Evidence", note: "The reports, data and method." },
          { to: "/feedback", label: "Feedback", note: "Tell us about a broken link." },
        ].map((item) => (
          <li key={item.to} className="border-b border-border py-3">
            <Link to={item.to} className="inline-block py-1 font-medium text-foreground">
              {item.label}
            </Link>
            <span className="block text-muted-foreground">{item.note}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

/** No canonical on the not-found screen, whose last match is the root itself. */
function canonicalLink(
  last: { routeId: string; pathname: string } | undefined,
): { rel: "canonical"; href: string }[] {
  if (!last || last.routeId === "__root__") return [];
  const path = last.pathname.replace(/\/+$/, "");
  return [{ rel: "canonical", href: `${SITE_ORIGIN}${path === "" ? "/" : path}` }];
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: ({ matches }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: `${siteConfig.name}` },
      { name: "description", content: siteConfig.tagline },
      { property: "og:site_name", content: siteConfig.name },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      // One address per page, without the query string a shared explorer view carries.
      ...canonicalLink(matches.at(-1)),
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=IBM+Plex+Mono:wght@400;500&display=swap",
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/**
 * A link to a folded entry opens it. Without this a reader lands on a closed
 * heading and has to work out that the answer is inside.
 */
function useOpenOnArrival() {
  useEffect(() => {
    const open = (hash: string) => {
      if (hash.length < 2) return;
      let target: HTMLElement | null = null;
      try {
        target = document.getElementById(decodeURIComponent(hash.slice(1)));
      } catch {
        return;
      }
      const entry = target?.closest("details");
      if (!target || !entry || entry.open) return;
      entry.open = true;
      target.scrollIntoView();
    };
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest("a[href*='#']") : null;
      if (link instanceof HTMLAnchorElement && link.pathname === window.location.pathname) {
        open(link.hash);
      }
    };
    const onHash = () => open(window.location.hash);
    onHash();
    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", onHash);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  useOpenOnArrival();

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main id="main" className="flex-1">
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
        </main>
        <SiteFooter />
      </div>
    </QueryClientProvider>
  );
}
