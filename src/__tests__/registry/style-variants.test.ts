import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  isCopiedUiPrimitive,
  isUiSdkStyle,
  officialUiSdkRegistryDependency,
  resolveStyleVariantItem,
  toUiSdkRegistryItem,
  UI_SDK_STYLES,
} from "@/registry/style-variants";

const dialogItem = {
  dependencies: ["@radix-ui/react-dialog", "lucide-react"],
  files: [{ path: "src/components/ui/dialog.tsx", type: "registry:component" }],
  name: "dialog",
  title: "Dialog",
  type: "registry:component",
};

const dataCardItem = {
  files: [
    {
      path: "src/components/thegridcn/data-card.tsx",
      type: "registry:component",
    },
  ],
  name: "data-card",
  title: "Data Card",
  type: "registry:component",
};

describe("registry style variants", () => {
  it("detects copied ui primitives vs HUD items", () => {
    expect(isCopiedUiPrimitive(dialogItem)).toBe(true);
    expect(isCopiedUiPrimitive(dataCardItem)).toBe(false);
    expect(isCopiedUiPrimitive({ name: "radix-vega" })).toBe(false);
  });

  it("turns ui primitives into passthroughs for UI SDK styles", () => {
    const resolved = resolveStyleVariantItem("ui-sdk-nova", dialogItem);

    expect(isUiSdkStyle("ui-sdk-nova")).toBe(true);
    expect(resolved.files).toBeUndefined();
    expect(resolved.dependencies).toBeUndefined();
    expect(resolved.registryDependencies).toEqual(["dialog"]);
    expect(resolved.docs).toContain("passthrough");
    expect(JSON.stringify(resolved)).not.toContain("@radix-ui/react-dialog");
  });

  it("leaves HUD items and Radix/Base copies unchanged", () => {
    expect(resolveStyleVariantItem("ui-sdk-nova", dataCardItem)).toEqual(
      dataCardItem
    );
    expect(resolveStyleVariantItem("radix-vega", dialogItem)).toEqual(
      dialogItem
    );
    expect(resolveStyleVariantItem("base-vega", dialogItem)).toEqual(
      dialogItem
    );
    expect(toUiSdkRegistryItem(dataCardItem)).toEqual(dataCardItem);
  });

  it("maps sonner to official UI SDK toast", () => {
    const sonnerItem = {
      dependencies: ["lucide-react", "sonner"],
      files: [
        { path: "src/components/ui/sonner.tsx", type: "registry:component" },
      ],
      name: "sonner",
      type: "registry:component",
    };
    const resolved = resolveStyleVariantItem("ui-sdk-nova", sonnerItem);

    expect(officialUiSdkRegistryDependency("sonner")).toBe("toast");
    expect(officialUiSdkRegistryDependency("dialog")).toBe("dialog");
    expect(resolved.registryDependencies).toEqual(["toast"]);
    expect(resolved.files).toBeUndefined();
    expect(resolved.docs).toContain("toast");
  });
});

describe("UI SDK passthroughs vs official registry", () => {
  it("resolves every passthrough in ui-sdk-nova and ui-sdk-vega", async () => {
    const published = JSON.parse(
      readFileSync(path.join(process.cwd(), "registry.json"), "utf8")
    ) as { items: Array<{ files?: Array<{ path?: string }>; name: string }> };

    const passthroughs = published.items.filter((item) =>
      isCopiedUiPrimitive(item)
    );
    expect(passthroughs.length).toBeGreaterThanOrEqual(51);

    const names = passthroughs.map((item) =>
      officialUiSdkRegistryDependency(item.name)
    );
    const unique = [...new Set(names)];
    const missing: string[] = [];

    await Promise.all(
      UI_SDK_STYLES.flatMap((style) =>
        unique.map(async (name) => {
          const url = `https://ui.shadcn.com/r/styles/${style}/${name}.json`;
          const response = await fetch(url);
          if (!response.ok) {
            missing.push(`${style}/${name} ${response.status}`);
          }
        })
      )
    );

    expect(missing).toEqual([]);
  }, 60_000);
});
