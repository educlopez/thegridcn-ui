import { getShadcnInstallItems } from "@/lib/registry-name";
import { SITE_ORIGIN } from "@/lib/site";
import {
  getComponentsJson,
  getRegistryStyleName,
  type RegistryPrimitive,
} from "@/registry/design-system";

export const SHADCN_PRIMITIVES = [
  {
    id: "radix" as const,
    label: "Radix UI",
    style: "radix-vega",
  },
  {
    id: "base" as const,
    label: "Base UI",
    style: "base-vega",
  },
  {
    id: "ui-sdk" as const,
    label: "UI SDK",
    style: "ui-sdk-nova",
  },
] as const;

export const DEFAULT_SHADCN_PRIMITIVE: RegistryPrimitive = "radix";
export const SHADCN_PRIMITIVE_STORAGE_KEY = "thegridcn-primitive:v1";

const primitiveIds = new Set<RegistryPrimitive>(
  SHADCN_PRIMITIVES.map((item) => item.id)
);

export function isRegistryPrimitive(
  value: string | null
): value is RegistryPrimitive {
  return value !== null && primitiveIds.has(value as RegistryPrimitive);
}

export function getPrimitivePreset(primitive: RegistryPrimitive): string {
  return `@thegridcn/${getRegistryStyleName(primitive)}`;
}

export function getPrimitivePresetInitUrl(
  primitive: RegistryPrimitive
): string {
  return `${SITE_ORIGIN}/r/${getRegistryStyleName(primitive)}.json`;
}

function shadcnRunnerFromAddPrefix(addPrefix: string): string {
  return addPrefix.replace(/\s+add\s*$/, "");
}

function wrapUiSdkInitUrl(url: string): string {
  const marker = "/r/";
  const index = url.indexOf(marker);
  if (index === -1) {
    return `  ${url} \\`;
  }
  const head = url.slice(0, index + marker.length);
  const tail = url.slice(index + marker.length);
  return `  ${head}\\\n${tail} \\`;
}

function wrapUiSdkInitCommand(runner: string, url: string): string {
  return `${runner} init \\\n${wrapUiSdkInitUrl(url)}\n  --force --no-reinstall`;
}

function wrapShadcnAddCommand(addPrefix: string, items: string[]): string {
  if (items.length === 0) {
    return addPrefix;
  }
  return `${addPrefix} \\\n  ${items.join(" \\\n  ")}`;
}

export function getPrimitiveMeta(primitive: RegistryPrimitive) {
  return (
    SHADCN_PRIMITIVES.find((item) => item.id === primitive) ??
    SHADCN_PRIMITIVES[0]
  );
}

export function buildShadcnAddCommand(
  addPrefix: string,
  primitive: RegistryPrimitive,
  items: string[] = []
): string {
  if (primitive === "ui-sdk") {
    const initCommand = wrapUiSdkInitCommand(
      shadcnRunnerFromAddPrefix(addPrefix),
      getPrimitivePresetInitUrl(primitive)
    );
    if (items.length === 0) {
      return initCommand;
    }
    return `${initCommand} && \\\n${wrapShadcnAddCommand(addPrefix, items)}`;
  }

  const parts = [getPrimitivePreset(primitive), ...items];
  return `${addPrefix} ${parts.join(" ")}`;
}

export function buildComponentInstallCommand(
  packageManagerPrefix: string,
  primitive: RegistryPrimitive,
  componentId: string,
  extraItems: string[] = []
): string {
  return buildShadcnAddCommand(packageManagerPrefix, primitive, [
    ...getShadcnInstallItems(componentId),
    ...extraItems,
  ]);
}

export function downloadComponentsJson(primitive: RegistryPrimitive): void {
  const blob = new Blob([getComponentsJson(primitive)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "components.json";
  link.click();
  URL.revokeObjectURL(url);
}
