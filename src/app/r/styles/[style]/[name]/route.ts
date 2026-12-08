import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { type NextRequest, NextResponse } from "next/server";
import {
  readRegistrySegment,
  registryDocumentPath,
  resolvePublicRegistryFile,
  resolveStyleRegistryFile,
} from "@/lib/registry-path";
import { resolveStyleVariantItem } from "@/registry/style-variants";

/**
 * Serves /r/styles/{style}/{name}.json
 *
 * Prefers the built file under public/r/styles. Falls back to transforming
 * the root registry item so `next dev` works before registry:build.
 */
const jsonHeaders = {
  "Cache-Control": "public, max-age=3600, s-maxage=3600",
  "Content-Type": "application/json",
};

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ style: string; name: string }> }
) {
  const { style, name } = await params;
  const styleName = readRegistrySegment(style);
  const componentName = readRegistrySegment(name);
  if (!(styleName && componentName)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const builtPath = resolveStyleRegistryFile(styleName, componentName);
    if (!builtPath) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (existsSync(builtPath)) {
      const content = await readFile(builtPath, "utf-8");
      return NextResponse.json(JSON.parse(content), {
        headers: jsonHeaders,
      });
    }

    const rootPath = resolvePublicRegistryFile(componentName);
    if (rootPath && existsSync(rootPath)) {
      const item = JSON.parse(await readFile(rootPath, "utf-8"));
      return NextResponse.json(resolveStyleVariantItem(styleName, item), {
        headers: jsonHeaders,
      });
    }

    const registryPath = registryDocumentPath();
    if (existsSync(registryPath)) {
      const registry = JSON.parse(await readFile(registryPath, "utf-8"));
      const item = registry.items?.find(
        (entry: { name: string }) => entry.name === componentName
      );
      if (item) {
        return NextResponse.json(resolveStyleVariantItem(styleName, item), {
          headers: jsonHeaders,
        });
      }
    }

    return NextResponse.json(
      {
        error: `Registry item "${componentName}" not found for style "${styleName}"`,
      },
      { status: 404 }
    );
  } catch (error) {
    console.error("Error serving style registry item:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
