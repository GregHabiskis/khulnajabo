import { tinaField } from "tinacms/tina-field";

/**
 * Click-to-edit wiring for Tina visual editing. Documents handed to
 * `useTina` carry `_content_source` metadata; production content imported
 * from JSON does not, so `tinaField` returns "" there and the attribute is
 * omitted — production markup stays clean.
 */
export function tinaFieldAttr(doc: unknown, property?: string, index?: number): string | undefined {
  if (!doc || typeof doc !== "object") return undefined;
  const value = tinaField(doc as Record<string, unknown>, property as never, index);
  return value || undefined;
}

/** Nested Tina document object (e.g. `settings.labels`) for `tinaFieldAttr`. */
export function childDoc(doc: unknown, key: string): unknown {
  return doc && typeof doc === "object" ? (doc as Record<string, unknown>)[key] : undefined;
}

/** Item document object inside a list field (e.g. `steps[0]`). */
export function itemDoc(doc: unknown, key: string, index: number): unknown {
  const list = childDoc(doc, key);
  return Array.isArray(list) ? list[index] : undefined;
}
