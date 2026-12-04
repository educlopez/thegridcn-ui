import { describe, expect, it } from "vitest";
import {
  isCopiedUiPrimitive,
  isUiSdkStyle,
  resolveStyleVariantItem,
  toUiSdkRegistryItem,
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
});
