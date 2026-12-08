import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { type NextRequest, NextResponse } from "next/server";
import {
  readRegistrySegment,
  registryDocumentPath,
  resolvePublicRegistryFile,
} from "@/lib/registry-path";

/**
 * Route handler to serve individual registry item JSON files
 * Matches: /r/[name].json
 *
 * This allows the shadcn CLI to fetch individual components:
 * npx shadcn@latest add http://localhost:3000/r/button.json
 *
 * Note: In production, Next.js will serve static files from public/r/ automatically.
 * This route handler provides a fallback if files don't exist in public/r/.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;
  const componentName = readRegistrySegment(name);
  if (!componentName) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const publicPath = resolvePublicRegistryFile(componentName);
    if (!publicPath) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (existsSync(publicPath)) {
      const content = await readFile(publicPath, "utf-8");
      return NextResponse.json(JSON.parse(content), {
        headers: {
          "Cache-Control": "public, max-age=3600, s-maxage=3600",
          "Content-Type": "application/json",
        },
      });
    }

    const registryPath = registryDocumentPath();
    if (existsSync(registryPath)) {
      const registryContent = await readFile(registryPath, "utf-8");
      const registry = JSON.parse(registryContent);

      const item = registry.items?.find(
        (entry: { name: string }) => entry.name === componentName
      );

      if (item) {
        return NextResponse.json(item, {
          headers: {
            "Cache-Control": "public, max-age=3600, s-maxage=3600",
            "Content-Type": "application/json",
          },
        });
      }
    }

    return NextResponse.json(
      { error: `Registry item "${componentName}" not found` },
      { status: 404 }
    );
  } catch (error) {
    console.error("Error serving registry item:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
