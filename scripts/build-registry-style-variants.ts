#!/usr/bin/env tsx
/**
 * Writes public/r/styles/{style}/{name}.json for each built registry item.
 *
 * Root public/r/{name}.json stays the Radix copies. UI SDK styles rewrite
 * copied ui/ primitives into passthroughs so they do not overwrite
 * @ui-sdk/react files in the consumer project.
 */

import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  REGISTRY_STYLE_FOLDERS,
  resolveStyleVariantItem,
  type StyleVariantItem,
} from "../src/registry/style-variants";

async function main() {
  const publicR = join(process.cwd(), "public/r");
  const files = await readdir(publicR);
  const jsonFiles = files.filter(
    (name) => name.endsWith(".json") && name !== "registry.json"
  );

  console.log("Writing registry style variants...");

  for (const style of REGISTRY_STYLE_FOLDERS) {
    const styleDir = join(publicR, "styles", style);
    await mkdir(styleDir, { recursive: true });

    for (const file of jsonFiles) {
      const source = JSON.parse(
        await readFile(join(publicR, file), "utf-8")
      ) as StyleVariantItem;
      const resolved = resolveStyleVariantItem(style, source);
      await writeFile(
        join(styleDir, file),
        `${JSON.stringify(resolved, null, 2)}\n`
      );
    }

    console.log(`  ${style}: ${jsonFiles.length} items`);
  }

  console.log("Registry style variants written.");
}

main().catch((error) => {
  console.error("Failed to build registry style variants:", error);
  process.exit(1);
});
