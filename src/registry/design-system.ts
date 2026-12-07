/**
 * shadcn design-system items.
 *
 * A single `components.json` can only hold one `{library}-{style}` value.
 * This registry ships `registry:base` presets so consumers can configure
 * Radix (`radix-vega`), Base UI (`base-vega`), or UI SDK (`ui-sdk-nova`,
 * `ui-sdk-vega`). Vega is the New York look this project already uses.
 * UI SDK ships Nova and Vega (`init --base ui-sdk --preset nova` or `--preset vega`).
 *
 * Themes and HUD components are CSS-based and work with any of those bases.
 * Copied `src/components/ui` items still import `@radix-ui/*` at the root
 * `/r/{name}.json` URL. UI SDK presets point `@thegridcn` at
 * `/r/styles/{style}/{name}.json`, where those ui items are passthroughs.
 */

export const THEGRIDCN_REGISTRY_URL = "https://thegridcn.com/r/{name}.json";
export const THEGRIDCN_REGISTRY_STYLE_URL =
  "https://thegridcn.com/r/styles/{style}/{name}.json";

export const REGISTRY_BASES = ["radix", "base", "ui-sdk"] as const;
export const REGISTRY_STYLES = ["vega", "nova"] as const;

export type RegistryPrimitive = (typeof REGISTRY_BASES)[number];
export type RegistryVisualStyle = (typeof REGISTRY_STYLES)[number];
export type RegistryStyleName =
  | "radix-vega"
  | "base-vega"
  | "ui-sdk-nova"
  | "ui-sdk-vega";

const DEFAULT_VISUAL_STYLE: Record<RegistryPrimitive, RegistryVisualStyle> = {
  base: "vega",
  radix: "vega",
  "ui-sdk": "nova",
};

const SHARED_CONFIG = {
  aliases: {
    components: "@/components",
    hooks: "@/hooks",
    lib: "@/lib",
    ui: "@/components/ui",
    utils: "@/lib/utils",
  },
  iconLibrary: "lucide",
  menuAccent: "subtle",
  menuColor: "default",
  registries: {
    "@thegridcn": THEGRIDCN_REGISTRY_URL,
  },
  rsc: true,
  rtl: false,
  tailwind: {
    baseColor: "neutral",
    css: "src/app/globals.css",
    cssVariables: true,
    prefix: "",
  },
  tsx: true,
} as const;

const UI_SDK_CONFIG = {
  ...SHARED_CONFIG,
  registries: {
    "@thegridcn": THEGRIDCN_REGISTRY_STYLE_URL,
  },
} as const;

export const REGISTRY_FONTS = [
  {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    description: "Rajdhani body font used by The Gridcn.",
    font: {
      // Vite installs Fontsource. The CLI defaults to
      // @fontsource-variable/<name>, and that package does not exist for
      // Rajdhani. This static package does. Next ignores it and keeps
      // next/font/google.
      dependency: "@fontsource/rajdhani",
      family: "'Rajdhani', sans-serif",
      import: "Rajdhani",
      provider: "google" as const,
      subsets: ["latin"],
      variable: "--font-sans",
      weight: ["300", "400", "500", "600", "700"],
    },
    name: "font-rajdhani",
    title: "Rajdhani",
    type: "registry:font" as const,
  },
  {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    description: "Orbitron display/heading font used by The Gridcn.",
    font: {
      family: "'Orbitron', sans-serif",
      import: "Orbitron",
      provider: "google" as const,
      subsets: ["latin"],
      variable: "--font-heading",
      weight: ["400", "500", "600", "700", "800", "900"],
    },
    name: "font-orbitron",
    title: "Orbitron",
    type: "registry:font" as const,
  },
  {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    description: "Geist Mono code font used by The Gridcn.",
    font: {
      family: "'Geist Mono Variable', monospace",
      import: "Geist_Mono",
      provider: "google" as const,
      subsets: ["latin"],
      variable: "--font-mono",
    },
    name: "font-geist-mono",
    title: "Geist Mono",
    type: "registry:font" as const,
  },
] as const;

// Bare names resolve against ui.shadcn.com/r/styles/{style}/.
// These fonts exist only in this registry, so the CLI must be sent to @thegridcn.
const FONT_REGISTRY_DEPENDENCIES = REGISTRY_FONTS.map(
  (item) => `@thegridcn/${item.name}`
);

const RADIX_VEGA_DOCS = `Configures components.json for Radix UI + Vega (the New York look).

Registers the @thegridcn namespace and installs Rajdhani, Orbitron, and Geist Mono.

This site and the copied src/components/ui items use Radix primitives. After this preset, add a theme (theme-ares) and any HUD components.`;

const BASE_VEGA_DOCS = `Configures components.json for Base UI + Vega (the New York look).

Registers the @thegridcn namespace and installs Rajdhani, Orbitron, and Geist Mono.

Theme CSS, intensity styles, and HUD/thegridcn components are CSS-based and work with Base UI. @thegridcn/button and other ui/ items still copy Radix source — keep your own Base UI primitives for those, or use @thegridcn/radix-vega instead.`;

const UI_SDK_NOVA_DOCS = `Configures components.json for UI SDK + Nova (shadcn init --base ui-sdk --preset nova).

Registers the @thegridcn namespace at /r/styles/{style}/{name}.json and installs Rajdhani, Orbitron, and Geist Mono.

Dialog, Select, and other ui/ primitives are passthroughs: they depend on the official shadcn item for your style and do not overwrite components/ui. HUD, radar, data-card, and theme CSS layer on top of @ui-sdk/react.`;

const UI_SDK_VEGA_DOCS = `Configures components.json for UI SDK + Vega (the New York look, same visual language as radix-vega / base-vega).

Registers the @thegridcn namespace at /r/styles/{style}/{name}.json and installs Rajdhani, Orbitron, and Geist Mono.

Same passthrough rules as ui-sdk-nova: copied ui/ items do not write Radix source over UI SDK primitives.`;

export const REGISTRY_BASE_ITEMS = [
  {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    config: {
      ...SHARED_CONFIG,
      style: "radix-vega",
    },
    description:
      "The Gridcn on Radix UI with Vega (New York) style, aliases, fonts, and the @thegridcn registry.",
    docs: RADIX_VEGA_DOCS,
    extends: "none",
    name: "radix-vega",
    registryDependencies: FONT_REGISTRY_DEPENDENCIES,
    title: "The Gridcn (Radix / Vega)",
    type: "registry:base" as const,
  },
  {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    config: {
      ...SHARED_CONFIG,
      style: "base-vega",
    },
    description:
      "The Gridcn on Base UI with Vega (New York) style, aliases, fonts, and the @thegridcn registry.",
    docs: BASE_VEGA_DOCS,
    extends: "none",
    name: "base-vega",
    registryDependencies: FONT_REGISTRY_DEPENDENCIES,
    title: "The Gridcn (Base UI / Vega)",
    type: "registry:base" as const,
  },
  {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    config: {
      ...UI_SDK_CONFIG,
      style: "ui-sdk-nova",
    },
    description:
      "The Gridcn on UI SDK with Nova style, aliases, fonts, and a style-aware @thegridcn registry URL.",
    docs: UI_SDK_NOVA_DOCS,
    extends: "none",
    name: "ui-sdk-nova",
    registryDependencies: FONT_REGISTRY_DEPENDENCIES,
    title: "The Gridcn (UI SDK / Nova)",
    type: "registry:base" as const,
  },
  {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    config: {
      ...UI_SDK_CONFIG,
      style: "ui-sdk-vega",
    },
    description:
      "The Gridcn on UI SDK with Vega (New York) style, aliases, fonts, and a style-aware @thegridcn registry URL.",
    docs: UI_SDK_VEGA_DOCS,
    extends: "none",
    name: "ui-sdk-vega",
    registryDependencies: FONT_REGISTRY_DEPENDENCIES,
    title: "The Gridcn (UI SDK / Vega)",
    type: "registry:base" as const,
  },
] as const;

export const DESIGN_SYSTEM_ITEMS = [...REGISTRY_FONTS, ...REGISTRY_BASE_ITEMS];

export type DesignSystemItem = (typeof DESIGN_SYSTEM_ITEMS)[number];

export function getRegistryStyleName(
  primitive: RegistryPrimitive,
  style?: RegistryVisualStyle
): RegistryStyleName {
  const visual = style ?? DEFAULT_VISUAL_STYLE[primitive];
  return `${primitive}-${visual}` as RegistryStyleName;
}

export function getRegistryBaseItem(
  primitive: RegistryPrimitive,
  style?: RegistryVisualStyle
) {
  const name = getRegistryStyleName(primitive, style);
  const item = REGISTRY_BASE_ITEMS.find((entry) => entry.name === name);
  if (!item) {
    throw new Error(`Missing registry:base item for ${name}`);
  }
  return item;
}

export function getComponentsJson(
  primitive: RegistryPrimitive,
  style?: RegistryVisualStyle
): string {
  const item = getRegistryBaseItem(primitive, style);
  return `${JSON.stringify(
    {
      $schema: "https://ui.shadcn.com/schema.json",
      ...item.config,
    },
    null,
    2
  )}\n`;
}

export function mergeDesignSystemItems<T extends { name: string }>(
  items: T[]
): Array<T | DesignSystemItem> {
  const reserved = new Set<string>(
    DESIGN_SYSTEM_ITEMS.map((item) => item.name)
  );
  const kept = items.filter((item) => !reserved.has(item.name));
  return [...kept, ...DESIGN_SYSTEM_ITEMS];
}
