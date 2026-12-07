# Install guide · shadcn CLI

The GridCN ships a [shadcn/ui](https://ui.shadcn.com/)-compatible registry. Every component is a single `npx shadcn add` away, either by namespace (`@thegridcn/button`) or by full URL. After install, see how to structure a [shadcn grid](/docs/shadcn-grid).

For programmatic use, see the [registry API reference](/docs/api).

---

## Prerequisites

A project that shadcn/ui can write into:

- Next.js 14+, Vite, Remix, or any React project supported by shadcn.
- Tailwind CSS 3.4+ (Tailwind 4 is recommended — that's what The GridCN uses).
- A `components.json` at the project root. If you don't have one yet:

```bash
npx shadcn@latest init
```

Pick **Radix UI**, **Base UI**, or **UI SDK**, then a style (Vega is the New York look this registry uses). UI SDK support needs **shadcn 4.24.0 or later**. Base color: `neutral`. CSS variables: yes.

Or skip the prompts and apply a Gridcn `registry:base` preset — see [Radix UI, Base UI, and UI SDK](#radix-ui-base-ui-and-ui-sdk).

---

## Radix UI, Base UI, and UI SDK

shadcn stores the primitive library in `components.json` `style` as `{library}-{style}`. Vega is this registry’s look (the old `new-york` style). UI SDK ships Nova and Vega (`npx shadcn@latest init --base ui-sdk --preset nova` or `--preset vega`). Requires shadcn 4.24.0 or later.

| `style` | Primitive library | Preset |
| --- | --- | --- |
| `radix-vega` | Radix UI (this site) | `@thegridcn/radix-vega` |
| `base-vega` | Base UI | `@thegridcn/base-vega` |
| `ui-sdk-nova` | UI SDK (`@ui-sdk/*`) | `@thegridcn/ui-sdk-nova` |
| `ui-sdk-vega` | UI SDK, Vega look | `@thegridcn/ui-sdk-vega` |

A project can only have one of those values. Apply the matching preset and it writes `style`, aliases, fonts (Rajdhani, Orbitron, Geist Mono), and the `@thegridcn` registry URL:

```bash
npx shadcn@latest add \
  @thegridcn/radix-vega
# or
npx shadcn@latest add \
  @thegridcn/base-vega
# or, on a UI SDK project
# (shadcn 4.24+). Use init
# with the preset URL so
# style and registries are
# written — add of a
# registry:base item does not.
npx shadcn@latest init \
  https://thegridcn.com/r/\
ui-sdk-nova.json \
  --force --no-reinstall
```

On [thegridcn.com](https://thegridcn.com) and in the [component explorer](https://thegridcn.com/components), pick **Radix UI**, **Base UI**, or **UI SDK**. The CLI command updates, and **Download components.json** gives you a pre-filled file — the same pattern other shadcn registries use.

**Works with any of those bases:** theme CSS (`theme-ares`, …), intensity styles, and HUD / thegridcn components that are CSS-based. Button, Dialog, and other primitives install from official shadcn using your `style`.

**This site's own `ui/` copies** still import `@radix-ui/*` (the showcase runs on Radix). `@thegridcn/button` at the root registry URL is that Radix source. Base UI apps should install `button` from shadcn after `base-vega`, not `@thegridcn/button`.

### UI SDK

Start from a UI SDK app (shadcn 4.24.0 or later), then **init** the Gridcn preset URL so `style` and `@thegridcn` are written. `npx shadcn add @thegridcn/ui-sdk-nova` leaves `components.json` unchanged. `--no-reinstall` skips the prompt to replace UI SDK primitives that `init --base ui-sdk` already wrote.

The command the site generates assumes that starting point: a UI SDK app, then this `init` URL.

`init --force` on an existing UI SDK project overwrites `style`, `baseColor`, and fonts with the Gridcn preset.

```bash
npx shadcn@latest init \
  --base ui-sdk --preset nova
npx shadcn@latest init \
  https://thegridcn.com/r/\
ui-sdk-nova.json \
  --force --no-reinstall
npx shadcn@latest add \
  @thegridcn/dialog \
  @thegridcn/select \
  @thegridcn/data-card \
  @thegridcn/radar \
  @thegridcn/thegridcn-tabs
```

Vega instead of Nova:

```bash
npx shadcn@latest init \
  --base ui-sdk --preset vega
npx shadcn@latest init \
  https://thegridcn.com/r/\
ui-sdk-vega.json \
  --force --no-reinstall
```

On that style, `@thegridcn/dialog` and `@thegridcn/select` are passthroughs: they depend on the official shadcn items (`dialog`, `select`) and do **not** write Radix copies over `components/ui/dialog.tsx` or `components/ui/select.tsx`. Data-card, radar, and the HUD tabs install as usual.

UI SDK has no `sonner` item. `@thegridcn/sonner` depends on official `toast` instead.

If you register the namespace by hand instead of applying the preset, include `{style}` so UI SDK projects do not fetch the root Radix copies:

```json
{
  "style": "ui-sdk-nova",
  "registries": {
    "@thegridcn": "https://thegridcn.com/r/styles/{style}/{name}.json"
  }
}
```

---

## Register the namespace (recommended)

Add `@thegridcn` once to your `components.json` and skip typing URLs:

```json
{
  "registries": {
    "@thegridcn": "https://thegridcn.com/r/{name}.json"
  }
}
```

From then on, every item is a short name away. If you applied a Gridcn preset (`add` for Radix/Base, `init <preset URL> --force` for UI SDK), this namespace is already registered. UI SDK presets use `/r/styles/{style}/{name}.json` so primitives follow your `style`.

```bash
# base shadcn component (our version, re-exported)
npx shadcn@latest add @thegridcn/button

# tron-flavored component
npx shadcn@latest add @thegridcn/data-card
npx shadcn@latest add @thegridcn/radar
npx shadcn@latest add @thegridcn/hud

# install several at once
npx shadcn@latest add @thegridcn/button @thegridcn/data-card @thegridcn/hud

# 3D component (pulls in three + @react-three/fiber)
npx shadcn@latest add @thegridcn/grid
```

You can also search and list the registry:

```bash
npx shadcn@latest search @thegridcn
npx shadcn@latest search @thegridcn --query "hud"
npx shadcn@latest list   @thegridcn
```

---

## Install by full URL (no setup)

If you'd rather not edit `components.json`, pass the full URL:

```bash
npx shadcn@latest add https://thegridcn.com/r/button.json
npx shadcn@latest add https://thegridcn.com/r/data-card.json
```

The CLI will:

1. Fetch the JSON manifest.
2. Resolve `registryDependencies` (sibling registry entries).
3. Resolve `dependencies` (npm packages) and install them with your package manager.
4. Write the TSX to `src/components/ui/` (base) or `src/components/thegridcn/` (Tron), honoring your `components.json` aliases.

---

## Install a theme

Themes ship as `registry:style` items that write a single CSS file with the `oklch()` variables baked in:

```bash
npx shadcn@latest add @thegridcn/theme-ares
npx shadcn@latest add @thegridcn/theme-tron
npx shadcn@latest add @thegridcn/theme-clu
npx shadcn@latest add @thegridcn/theme-athena
npx shadcn@latest add @thegridcn/theme-aphrodite
npx shadcn@latest add @thegridcn/theme-poseidon
```

Each writes to `src/styles/thegridcn-theme.css`. Import it from your global CSS:

```css
/* src/app/globals.css */
@import "tailwindcss";
@import "../styles/thegridcn-theme.css";
```

If you want multiple themes side-by-side with `data-theme` switching, use the raw token files instead (see [Tokens export](#tokens-export) below).

---

## Listing available components

Every registry entry is mirrored under `public/r/` and served at `/r/<name>.json`. The canonical list lives in [`registry.json`](https://github.com/educlopez/thegridcn-ui/blob/main/registry.json) at the project root. To enumerate names locally:

```bash
# from a clone of thegridcn-ui
jq -r '.items[].name' registry.json | sort -u
```

To enumerate names from the repo on GitHub:

```bash
curl -sL https://raw.githubusercontent.com/educlopez/thegridcn-ui/main/registry.json | jq -r '.items[].name' | sort -u
```

---

## Complete example

Install a button, a Tron data card, the Ares theme, then render it.

```bash
# 1. init shadcn if you haven't (Radix, Base UI, or UI SDK)
npx shadcn@latest init

# 2. apply a Gridcn base (registers @thegridcn + fonts)
npx shadcn@latest add @thegridcn/radix-vega

# 3. install a theme and components
npx shadcn@latest add @thegridcn/theme-ares @thegridcn/button @thegridcn/data-card
```

```tsx
// app/page.tsx
import { Button } from "@/components/ui/button";
import { DataCard } from "@/components/thegridcn/data-card";

export default function Page() {
  return (
    <div className="min-h-screen bg-background p-8">
      <DataCard
        subtitle="PROGRAM"
        title="FLYNN"
        status="active"
        fields={[
          { label: "STATUS", value: "ACTIVE" },
          { label: "TYPE", value: "USER" },
        ]}
      />
      <Button className="mt-6">Enter the Grid</Button>
    </div>
  );
}
```

---

## Tokens export

If you'd rather not install a full theme style file, grab just the CSS variables:

- CSS: `https://thegridcn.com/tokens/<theme>.css`
- JSON: `https://thegridcn.com/tokens/<theme>.json`
- Manifest: `https://thegridcn.com/tokens/index.json`

Available theme names: `tron`, `ares`, `clu`, `athena`, `aphrodite`, `poseidon`.

```css
/* drop into your app's globals.css */
@import "https://thegridcn.com/tokens/ares.css";
```

Or regenerate locally:

```bash
pnpm tokens:build
```

---

## Troubleshooting

**`Component "foo" not found`**
Check the exact name in `registry.json` — some Tron variants are prefixed (`thegridcn-badge`, `thegridcn-timeline`, etc.) to disambiguate from the base shadcn component.

**`Cannot find module '@/components/ui/...'`**
Your `components.json` aliases don't match The GridCN's defaults. Either align your aliases (`components: "@/components"`, `ui: "@/components/ui"`) or update the imports after install.

**Tailwind classes not applying**
The GridCN is built on Tailwind 4. On Tailwind 3 most utilities work, but you'll need to port `@theme inline` blocks from `src/app/globals.css` to your `tailwind.config.*`. The `tokens/<theme>.json` file is the easiest bridge.

**3D components fail to render**
The Three.js components (`grid`, `tunnel`, `grid-floor`) must be dynamically imported with `ssr: false` in Next.js:

```tsx
import dynamic from "next/dynamic";

const Grid3D = dynamic(() => import("@/components/thegridcn/grid").then(m => m.Grid), {
  ssr: false,
});
```

**Multiple themes on one page**
Wrap the section in `<div data-theme="tron">…</div>` after importing each theme CSS or the raw tokens. The `data-theme` attribute cascades CSS variables locally.

---

## Registry compatibility status

The registry is generated by `shadcn build` (see `pnpm registry:build`) and follows the [`registry-item.json` schema](https://ui.shadcn.com/schema/registry-item.json). It is consumed out-of-the-box by `npx shadcn@latest add <url>`.

Verified working:

- Single-file `registry:component` items (base + tron).
- Items with `dependencies` (npm) and `registryDependencies` (sibling items).
- `registry:style` theme items.
- `registry:base` presets (`radix-vega`, `base-vega`, `ui-sdk-nova`, `ui-sdk-vega`) and `registry:font` items.
- UI SDK style payloads at `/r/styles/{style}/{name}.json` that leave official `components/ui` primitives in place.

Known limitations:

- The 3D components don't declare `ssr: false` in their registry entries. Consumers must wrap them with `dynamic(..., { ssr: false })` themselves (see Troubleshooting).

If you hit anything else, open an issue at the repo.
