import type { AttributeDefinition, PublicVariant } from "./api";

export type OptionState = "available" | "soldout" | "impossible";

export interface OptionGroup {
  key: string;
  values: { value: string; state: OptionState; selected: boolean }[];
}

/** Key used when variants have no attributes to tell them apart: the shopper picks by variant name. */
export const VARIANT_NAME_KEY = "variant";

/** What the shopper chooses by: the attributes, or the names when several variants have none. */
function choices(variants: PublicVariant[]): PublicVariant[] {
  if (variants.length < 2 || variants.some((variant) => Object.keys(variant.attributes).length > 0)) return variants;
  return variants.map((variant) => ({ ...variant, attributes: { [VARIANT_NAME_KEY]: variant.name } }));
}

/** The variant whose attributes are exactly the chosen ones; a lone variant needs no choice. */
export function resolveSelection(variants: PublicVariant[], selected: Record<string, string>): PublicVariant | null {
  if (variants.length === 1) return variants[0];
  const chosen = Object.entries(selected);
  const index = choices(variants).findIndex((variant) => {
    const keys = Object.keys(variant.attributes);
    return keys.length === chosen.length && chosen.every(([key, value]) => variant.attributes[key] === value);
  });
  return index === -1 ? null : variants[index];
}

/**
 * Every attribute value with whether picking it (keeping the other choices) leads to a real variant,
 * and whether all such variants are out of stock. `inStock` is null while availability is loading.
 */
export function optionStates(
  variants: PublicVariant[],
  selected: Record<string, string>,
  inStock: Record<string, boolean> | null,
  definitions: AttributeDefinition[] = [],
): OptionGroup[] {
  variants = choices(variants);
  const order = new Map<string, string[]>();
  for (const variant of variants) {
    for (const [key, value] of Object.entries(variant.attributes)) {
      const values = order.get(key) ?? [];
      if (!values.includes(value)) values.push(value);
      order.set(key, values);
    }
  }

  // The category's definitions give the natural order (S, M, L); unknown keys and values go last.
  const rank = (list: string[], item: string) => (list.includes(item) ? list.indexOf(item) : list.length);
  const keys = definitions.map((d) => d.key);
  const groups = [...order].sort(([a], [b]) => rank(keys, a) - rank(keys, b));
  for (const [key, values] of groups) {
    const defined = definitions.find((d) => d.key === key)?.values ?? [];
    values.sort((a, b) => rank(defined, a) - rank(defined, b));
  }

  return groups.map(([key, values]) => ({
    key,
    values: values.map((value) => {
      const candidates = variants.filter(
        (variant) =>
          variant.attributes[key] === value &&
          Object.entries(selected).every(([otherKey, otherValue]) => otherKey === key || variant.attributes[otherKey] === otherValue),
      );
      const state: OptionState =
        candidates.length === 0 ? "impossible" : inStock && candidates.every((variant) => inStock[variant.id] === false) ? "soldout" : "available";
      return { value, state, selected: selected[key] === value };
    }),
  }));
}
