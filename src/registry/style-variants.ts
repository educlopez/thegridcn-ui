/**
 * Per-style registry payloads.
 *
 * Official shadcn resolves third-party URLs with `{name}` and `{style}`.
 * Root `/r/{name}.json` stays the Radix copies (existing consumers and the
 * public @thegridcn index). UI SDK projects run
 * `npx shadcn@latest init https://thegridcn.com/r/ui-sdk-nova.json --force --no-reinstall`
 * (or `ui-sdk-vega`) so `style` and `@thegridcn` point at
 * `/r/styles/{style}/{name}.json`. `shadcn add` of a registry:base item does
 * not apply that config.
 *
 * Under a `ui-sdk-*` style, copied `src/components/ui` items become
 * passthroughs: no files, no `@radix-ui/*` dependencies, and a bare
 * registryDependency so the CLI installs the official primitive for the
 * project's style (`ui-sdk-nova`, …). HUD / thegridcn files are unchanged.
 */

export const UI_SDK_STYLES = ["ui-sdk-nova", "ui-sdk-vega"] as const;
export const COPIED_SOURCE_STYLES = ["radix-vega", "base-vega"] as const;
export const REGISTRY_STYLE_FOLDERS = [
  ...COPIED_SOURCE_STYLES,
  ...UI_SDK_STYLES,
] as const;

export type RegistryStyleFolder = (typeof REGISTRY_STYLE_FOLDERS)[number];

export const UI_SDK_PRIMITIVE_DOCS = `This item is a passthrough for UI SDK projects.

It does not write components/ui/*.tsx. Dialog, Select, and other primitives stay the ones installed by shadcn init --base ui-sdk (packages @ui-sdk/react). HUD and theme items from this registry layer on top.

If a primitive is missing, add the official name (dialog, select, toast, …) with npx shadcn@latest add — the CLI uses your components.json style (ui-sdk-nova or ui-sdk-vega).`;

export const UI_SDK_REGISTRY_DEPENDENCY_ALIASES: Record<string, string> = {
  sonner: "toast",
};

export function officialUiSdkRegistryDependency(name: string): string {
  return UI_SDK_REGISTRY_DEPENDENCY_ALIASES[name] ?? name;
}

interface RegistryFile {
  path?: string;
}

export interface StyleVariantItem {
  dependencies?: string[];
  description?: string;
  docs?: string;
  files?: RegistryFile[];
  name?: string;
  registryDependencies?: string[];
  [key: string]: unknown;
}

export function isUiSdkStyle(style: string): boolean {
  return style.startsWith("ui-sdk-");
}

export function isCopiedUiPrimitive(item: StyleVariantItem): boolean {
  const files = item.files ?? [];
  if (files.length === 0) {
    return false;
  }

  const fromUiFolder = files.some((file) => {
    const path = file.path ?? "";
    return /(?:^|\/)components\/ui\//.test(path);
  });
  const fromThegridcn = files.some((file) => {
    const path = file.path ?? "";
    return path.includes("/thegridcn/");
  });

  return fromUiFolder && !fromThegridcn;
}

export function toUiSdkRegistryItem(item: StyleVariantItem): StyleVariantItem {
  if (!isCopiedUiPrimitive(item) || typeof item.name !== "string") {
    return item;
  }

  const { dependencies: _dependencies, files: _files, ...rest } = item;
  const officialName = officialUiSdkRegistryDependency(item.name);
  const mapped = officialName !== item.name;

  return {
    ...rest,
    description: mapped
      ? `Passthrough to official UI SDK ${officialName} (no ${item.name} item in that style). Does not copy Radix source.`
      : typeof item.description === "string"
        ? item.description
        : `Official shadcn ${item.name} for the project's UI SDK style. Does not copy Radix source.`,
    docs: mapped
      ? `${UI_SDK_PRIMITIVE_DOCS}\n\nUI SDK has no ${item.name} item. This passthrough depends on official ${officialName} instead.`
      : UI_SDK_PRIMITIVE_DOCS,
    registryDependencies: [officialName],
  };
}

export function resolveStyleVariantItem(
  style: string,
  item: StyleVariantItem
): StyleVariantItem {
  if (isUiSdkStyle(style)) {
    return toUiSdkRegistryItem(item);
  }
  return item;
}
