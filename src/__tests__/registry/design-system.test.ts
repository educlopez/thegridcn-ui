import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  DESIGN_SYSTEM_ITEMS,
  getRegistryBaseItem,
  getRegistryStyleName,
  mergeDesignSystemItems,
  REGISTRY_BASE_ITEMS,
  REGISTRY_FONTS,
  THEGRIDCN_REGISTRY_STYLE_URL,
  THEGRIDCN_REGISTRY_URL,
} from "@/registry/design-system";

interface RegistryFont {
  dependency?: string;
  family: string;
  import: string;
  provider: string;
}

interface RegistryFileItem {
  config?: { registries?: Record<string, string>; style?: string };
  files?: Array<{ path: string }>;
  font?: RegistryFont;
  name: string;
  registryDependencies?: string[];
  type: string;
}

const publishedRegistry = JSON.parse(
  readFileSync(path.join(process.cwd(), "registry.json"), "utf8")
) as { items: RegistryFileItem[] };

describe("design-system registry items", () => {
  it("maps primitives to shadcn style names", () => {
    expect(getRegistryStyleName("radix")).toBe("radix-vega");
    expect(getRegistryStyleName("base")).toBe("base-vega");
    expect(getRegistryStyleName("ui-sdk")).toBe("ui-sdk-nova");
    expect(getRegistryStyleName("ui-sdk", "vega")).toBe("ui-sdk-vega");
  });

  it("ships registry:base presets for Radix, Base UI, and UI SDK", () => {
    const radix = getRegistryBaseItem("radix");
    const base = getRegistryBaseItem("base");
    const uiSdk = getRegistryBaseItem("ui-sdk");
    const uiSdkVega = getRegistryBaseItem("ui-sdk", "vega");

    expect(REGISTRY_BASE_ITEMS).toHaveLength(4);
    expect(radix.type).toBe("registry:base");
    expect(base.type).toBe("registry:base");
    expect(uiSdk.type).toBe("registry:base");
    expect(radix.config.style).toBe("radix-vega");
    expect(base.config.style).toBe("base-vega");
    expect(uiSdk.config.style).toBe("ui-sdk-nova");
    expect(uiSdkVega.config.style).toBe("ui-sdk-vega");
    expect(radix.config.registries["@thegridcn"]).toBe(THEGRIDCN_REGISTRY_URL);
    expect(base.config.registries["@thegridcn"]).toBe(THEGRIDCN_REGISTRY_URL);
    expect(uiSdk.config.registries["@thegridcn"]).toBe(
      THEGRIDCN_REGISTRY_STYLE_URL
    );
    expect(uiSdkVega.config.registries["@thegridcn"]).toBe(
      THEGRIDCN_REGISTRY_STYLE_URL
    );
  });

  it("installs Rajdhani from the static Fontsource package on Vite", () => {
    const rajdhani = REGISTRY_FONTS.find(
      (font) => font.name === "font-rajdhani"
    );
    const orbitron = REGISTRY_FONTS.find(
      (font) => font.name === "font-orbitron"
    );
    const geistMono = REGISTRY_FONTS.find(
      (font) => font.name === "font-geist-mono"
    );

    expect(rajdhani?.font.dependency).toBe("@fontsource/rajdhani");
    expect(rajdhani?.font.provider).toBe("google");
    expect(rajdhani?.font.import).toBe("Rajdhani");
    expect(rajdhani?.font.family).toBe("'Rajdhani', sans-serif");
    expect(JSON.stringify(rajdhani)).not.toContain(
      "@fontsource-variable/rajdhani"
    );
    expect(orbitron?.font).not.toHaveProperty("dependency");
    expect(geistMono?.font).not.toHaveProperty("dependency");

    const published = publishedRegistry.items.find(
      (item) => item.name === "font-rajdhani"
    );
    expect(published?.type).toBe("registry:font");
    expect(published?.font?.dependency).toBe("@fontsource/rajdhani");
    expect(published?.font?.provider).toBe("google");
    expect(JSON.stringify(published)).not.toContain(
      "@fontsource-variable/rajdhani"
    );
  });

  it("installs Tron fonts from either base via this registry", () => {
    const fontNames = REGISTRY_FONTS.map((font) => font.name);

    expect(fontNames).toEqual([
      "font-rajdhani",
      "font-orbitron",
      "font-geist-mono",
    ]);

    for (const item of REGISTRY_BASE_ITEMS) {
      expect(item.registryDependencies).toEqual(
        fontNames.map((name) => `@thegridcn/${name}`)
      );
    }
  });

  it("does not publish bare dependencies that only exist in this registry", () => {
    const uiPrimitiveNames = new Set(
      publishedRegistry.items
        .filter((item) =>
          (item.files ?? []).some((file) =>
            file.path.includes("/components/ui/")
          )
        )
        .map((item) => item.name)
    );
    const ownOnlyNames = new Set(
      publishedRegistry.items
        .filter((item) => {
          if (uiPrimitiveNames.has(item.name)) {
            return false;
          }
          if (
            item.type === "registry:font" ||
            item.type === "registry:base" ||
            item.type === "registry:style"
          ) {
            return true;
          }
          return (item.files ?? []).some((file) =>
            file.path.includes("/thegridcn/")
          );
        })
        .map((item) => item.name)
    );

    const bareOwnOnlyDeps: string[] = [];
    for (const item of publishedRegistry.items) {
      for (const dependency of item.registryDependencies ?? []) {
        const bare = !(
          dependency.startsWith("@") || dependency.includes("://")
        );
        if (bare && ownOnlyNames.has(dependency)) {
          bareOwnOnlyDeps.push(`${item.name} -> ${dependency}`);
        }
      }
    }

    expect(bareOwnOnlyDeps).toEqual([]);

    const presets = publishedRegistry.items.filter(
      (item) => item.type === "registry:base"
    );
    expect(presets).toHaveLength(4);
    expect(presets.map((item) => item.name)).toEqual(
      expect.arrayContaining([
        "base-vega",
        "radix-vega",
        "ui-sdk-nova",
        "ui-sdk-vega",
      ])
    );
    for (const preset of presets) {
      expect(preset.registryDependencies).toEqual([
        "@thegridcn/font-rajdhani",
        "@thegridcn/font-orbitron",
        "@thegridcn/font-geist-mono",
      ]);
    }

    const uiSdkNova = presets.find((item) => item.name === "ui-sdk-nova");
    expect(uiSdkNova?.config?.style).toBe("ui-sdk-nova");
    expect(uiSdkNova?.config?.registries?.["@thegridcn"]).toContain(
      "/r/styles/{style}/{name}.json"
    );
  });

  it("merges design-system items without duplicating names", () => {
    const merged = mergeDesignSystemItems([
      { name: "button" },
      { name: "radix-vega" },
    ]);
    const names = merged.map((item) => item.name);

    expect(names).toEqual([
      "button",
      "font-rajdhani",
      "font-orbitron",
      "font-geist-mono",
      "radix-vega",
      "base-vega",
      "ui-sdk-nova",
      "ui-sdk-vega",
    ]);
    expect(DESIGN_SYSTEM_ITEMS.length).toBe(7);
  });
});
