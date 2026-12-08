import { describe, expect, it } from "vitest";
import {
  getRegistryName,
  getShadcnInstallItems,
  isOfficialShadcnPrimitive,
} from "@/lib/registry-name";
import {
  buildComponentInstallCommand,
  buildShadcnAddCommand,
  getPrimitivePreset,
  getPrimitivePresetInitUrl,
} from "@/lib/shadcn-primitive";
import { getComponentsJson } from "@/registry/design-system";

describe("shadcn primitive install commands", () => {
  it("prefixes the matching registry:base preset", () => {
    expect(getPrimitivePreset("radix")).toBe("@thegridcn/radix-vega");
    expect(getPrimitivePreset("base")).toBe("@thegridcn/base-vega");
    expect(getPrimitivePreset("ui-sdk")).toBe("@thegridcn/ui-sdk-nova");
    expect(getPrimitivePresetInitUrl("ui-sdk")).toBe(
      "https://thegridcn.com/r/ui-sdk-nova.json"
    );
    expect(buildShadcnAddCommand("npx shadcn@latest add", "base")).toBe(
      "npx shadcn@latest add @thegridcn/base-vega"
    );
    expect(buildShadcnAddCommand("npx shadcn@latest add", "ui-sdk")).toBe(
      "npx shadcn@latest init \\\n  https://thegridcn.com/r/\\\nui-sdk-nova.json \\\n  --force --no-reinstall"
    );
  });

  it("installs official shadcn primitives so Base UI follows components.json style", () => {
    expect(isOfficialShadcnPrimitive("button-example")).toBe(true);
    expect(getShadcnInstallItems("button-example")).toEqual(["button"]);
    expect(
      buildComponentInstallCommand(
        "pnpm dlx shadcn@latest add",
        "base",
        "button-example"
      )
    ).toBe("pnpm dlx shadcn@latest add @thegridcn/base-vega button");
  });

  it("installs HUD items from the @thegridcn registry", () => {
    expect(getRegistryName("grid-3d")).toBe("grid");
    expect(getShadcnInstallItems("data-card")).toEqual([
      "@thegridcn/data-card",
    ]);
    expect(
      buildComponentInstallCommand(
        "npx shadcn@latest add",
        "radix",
        "data-card",
        ["@thegridcn/theme-ares"]
      )
    ).toBe(
      "npx shadcn@latest add @thegridcn/radix-vega @thegridcn/data-card @thegridcn/theme-ares"
    );
    expect(
      buildComponentInstallCommand(
        "pnpm dlx shadcn@latest add",
        "ui-sdk",
        "data-card"
      )
    ).toBe(
      "pnpm dlx shadcn@latest init \\\n  https://thegridcn.com/r/\\\nui-sdk-nova.json \\\n  --force --no-reinstall && \\\npnpm dlx shadcn@latest add \\\n  @thegridcn/data-card"
    );
  });

  it("builds a downloadable components.json for each primitive", () => {
    const radix = JSON.parse(getComponentsJson("radix"));
    const base = JSON.parse(getComponentsJson("base"));
    const uiSdk = JSON.parse(getComponentsJson("ui-sdk"));

    expect(radix.style).toBe("radix-vega");
    expect(base.style).toBe("base-vega");
    expect(uiSdk.style).toBe("ui-sdk-nova");
    expect(radix.registries["@thegridcn"]).toContain("/r/{name}.json");
    expect(base.registries["@thegridcn"]).toBe(radix.registries["@thegridcn"]);
    expect(uiSdk.registries["@thegridcn"]).toContain(
      "/r/styles/{style}/{name}.json"
    );
  });
});
