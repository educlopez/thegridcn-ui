import { resolve, sep } from "node:path";

const REGISTRY_SEGMENT = /^[a-z0-9][a-z0-9-]*$/i;

function inside(root: string, filePath: string): string | null {
  if (!filePath.startsWith(`${root}${sep}`)) {
    return null;
  }
  return filePath;
}

export function readRegistrySegment(value: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    return null;
  }

  if (
    decoded.includes("%") ||
    decoded.includes("..") ||
    decoded.includes("/") ||
    decoded.includes("\\") ||
    decoded.includes("\0")
  ) {
    return null;
  }

  const name = decoded.replace(/\.json$/, "");
  if (!REGISTRY_SEGMENT.test(name)) {
    return null;
  }

  return name;
}

export function resolvePublicRegistryFile(name: string): string | null {
  const root = resolve(process.cwd(), "public", "r");
  return inside(root, resolve(root, `${name}.json`));
}

export function resolveStyleRegistryFile(
  style: string,
  name: string
): string | null {
  const stylesRoot = resolve(process.cwd(), "public", "r", "styles");
  const styleRoot = resolve(stylesRoot, style);
  if (!inside(stylesRoot, styleRoot)) {
    return null;
  }
  return inside(styleRoot, resolve(styleRoot, `${name}.json`));
}

export function registryDocumentPath(): string {
  return resolve(process.cwd(), "registry.json");
}
