import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { type NextRequest, NextResponse } from "next/server";
import { resolveStyleVariantItem } from "@/registry/style-variants";

/**
 * Serves /r/styles/{style}/{name}.json
 *
 * Prefers the built file under public/r/styles. Falls back to transforming
 * the root registry item so `next dev` works before registry:build.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ style: string; name: string }> }
) {
  try {
    const { style, name } = await params;
    const componentName = name.replace(/\.json$/, "");

    const builtPath = join(
      process.cwd(),
      "public",
      "r",
      "styles",
      style,
      `${componentName}.json`
    );
    if (existsSync(builtPath)) {
      const content = await readFile(builtPath, "utf-8");
      return NextResponse.json(JSON.parse(content), {
        headers: {
          "Cache-Control": "public, max-age=3600, s-maxage=3600",
          "Content-Type": "application/json",
        },
      });
    }

    const rootPath = join(
      process.cwd(),
      "public",
      "r",
      `${componentName}.json`
    );
    if (existsSync(rootPath)) {
      const item = JSON.parse(await readFile(rootPath, "utf-8"));
      return NextResponse.json(resolveStyleVariantItem(style, item), {
        headers: {
          "Cache-Control": "public, max-age=3600, s-maxage=3600",
          "Content-Type": "application/json",
        },
      });
    }

    const registryPath = join(process.cwd(), "registry.json");
    if (existsSync(registryPath)) {
      const registry = JSON.parse(await readFile(registryPath, "utf-8"));
      const item = registry.items?.find(
        (entry: { name: string }) => entry.name === componentName
      );
      if (item) {
        return NextResponse.json(resolveStyleVariantItem(style, item), {
          headers: {
            "Cache-Control": "public, max-age=3600, s-maxage=3600",
            "Content-Type": "application/json",
          },
        });
      }
    }

    return NextResponse.json(
      {
        error: `Registry item "${componentName}" not found for style "${style}"`,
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
