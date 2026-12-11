A shadcn grid is a CSS Grid layout for shadcn/ui components. The grid controls columns and gaps; the cards inside it control how each item looks. The Gridcn adds installable Tron-style cards and panels without replacing your layout CSS.

## Choose a grid layout

| What you need | Start with | What controls the layout |
| --- | --- | --- |
| Equal-width metric cards or a gallery | Tailwind CSS Grid with shadcn/ui [Card](https://ui.shadcn.com/docs/components/base/card), or The Gridcn's DataCard in the example below | The parent sets the column count at each breakpoint. |
| Feature cards with different spans | The Gridcn's [Bento Grid registry item](/r/bento-grid.json) | Cards stack in one column on mobile. At `md` and above, choose two, three, or four columns and set the span on each item. |
| Records you need to sort or filter by column | shadcn/ui [Data Table](https://ui.shadcn.com/docs/components/base/data-table) | Use rows and columns for comparable data, not a visual grid of cards. |

## Install

Start with the [install guide](/docs/install), then pull the grid and panel components from the registry. For a full-page example, open the [dashboard template](/templates/dashboard) or the [landing template](/templates/landing).

## Build a responsive dashboard with shadcn grid

This example builds a small operations dashboard with three metric cards, a status bar, and an incident list. It uses sample data: no API, chart library, or WebGL.

### 1. Install the two registry components

In a Next.js App Router project with Tailwind CSS and shadcn/ui already set up (see the [install guide](/docs/install)), run this from the project root:

```bash
npx shadcn@4.22.1 add https://thegridcn.com/r/data-card.json https://thegridcn.com/r/status-bar.json
```

The command uses the CLI version tested for this example. The full URLs work without registering the namespace. With the default `@/components` alias, the files land under `components/thegridcn` (inside `src` if your app uses it).

### 2. Add the dashboard page

Create `app/dashboard/page.tsx` (or `src/app/dashboard/page.tsx`):

```tsx
import { DataCard } from "@/components/thegridcn/data-card";
import { StatusBar } from "@/components/thegridcn/status-bar";

const metrics = [
  { title: "Requests", label: "Last hour", value: "12,480" },
  { title: "Latency", label: "p95", value: "184 ms" },
  { title: "Availability", label: "Last 24 hours", value: "99.98%" },
];

export default function DashboardPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">Operations dashboard</h1>
        <p className="text-sm text-muted-foreground">Sample service data</p>
        <StatusBar leftContent="All systems operational" rightContent="Demo" />
      </header>

      <section aria-labelledby="metrics-heading">
        <h2 id="metrics-heading" className="mb-3 text-lg font-medium">
          Service metrics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {metrics.map(({ title, label, value }) => (
            <DataCard key={title} title={title} fields={[{ label, value }]} />
          ))}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="rounded border bg-card p-4">
          <h2 className="mb-2 text-lg font-medium">Recent incidents</h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>Cache latency spike — resolved</li>
            <li>Scheduled database maintenance — completed</li>
          </ul>
        </section>
        <section className="rounded border bg-card p-4">
          <h2 className="mb-2 text-lg font-medium">On call</h2>
          <p className="text-sm text-muted-foreground">Platform team</p>
        </section>
      </div>
    </main>
  );
}
```

### 3. Check the layout

Start the app with `npm run dev` (or your package manager's equivalent) and open `/dashboard`. The metric cards stack on mobile, switch to two columns at `sm`, and fill three at `lg`. At `lg`, the incident list and on-call panel also sit side by side, in a 2:1 split. No client-side viewport checks are needed.

When adapting the dashboard, test with a long metric label or incident ID. The `minmax(0, …)` tracks let the incident and on-call columns shrink. They do not wrap long unbroken text. Set `overflow-wrap: anywhere` on the text element if it overflows its panel; this does not depend on a Tailwind utility.

To see a larger version with charts and additional panels, open the [full dashboard template](/templates/dashboard).

## When to use The Gridcn

Use The Gridcn when you want a Tron UI look on top of shadcn/ui and a ready grid for dashboards or marketing pages. Stay on shadcn/ui alone when you only need unstyled primitives.
