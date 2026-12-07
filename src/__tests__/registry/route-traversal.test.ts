import type { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET as getRegistryItem } from "@/app/r/[name]/route";
import { GET as getStyleRegistryItem } from "@/app/r/styles/[style]/[name]/route";

const request = new Request("http://localhost/r/item.json") as NextRequest;

const traversalNames = [
  "..%2Fpackage.json",
  "%2e%2e%2Fpackage.json",
  "..%252Fpackage.json",
  "..%5Cpackage.json",
  "../package.json",
  "..\\package.json",
  "button%00.json",
  "../../package.json",
  "..%2F..%2Fpackage.json",
];

const traversalStyles = ["..%2F..", "%2e%2e", "..%252F", "..%5C", "..\\.."];

async function readJson(response: Response) {
  const text = await response.text();
  return { status: response.status, text };
}

describe("registry route path traversal", () => {
  it.each(traversalNames)("rejects name %s", async (name) => {
    const { status, text } = await readJson(
      await getRegistryItem(request, {
        params: Promise.resolve({ name }),
      })
    );

    expect(status).toBe(404);
    expect(text).not.toContain("project-ares");
    expect(text).not.toContain('"dependencies"');
  });

  it.each(traversalStyles)("rejects style %s", async (style) => {
    const { status, text } = await readJson(
      await getStyleRegistryItem(request, {
        params: Promise.resolve({ name: "button.json", style }),
      })
    );

    expect(status).toBe(404);
    expect(text).not.toContain("project-ares");
  });

  it("serves a valid registry item", async () => {
    const { status, text } = await readJson(
      await getRegistryItem(request, {
        params: Promise.resolve({ name: "button.json" }),
      })
    );
    expect(status).toBe(200);
    expect(JSON.parse(text).name).toBe("button");
  });

  it("serves the ui-sdk preset", async () => {
    const { status, text } = await readJson(
      await getRegistryItem(request, {
        params: Promise.resolve({ name: "ui-sdk-nova.json" }),
      })
    );
    expect(status).toBe(200);
    expect(JSON.parse(text).name).toBe("ui-sdk-nova");
  });

  it("serves a valid style variant", async () => {
    const { status, text } = await readJson(
      await getStyleRegistryItem(request, {
        params: Promise.resolve({ name: "button.json", style: "radix-vega" }),
      })
    );
    expect(status).toBe(200);
    expect(JSON.parse(text).name).toBe("button");
  });
});
