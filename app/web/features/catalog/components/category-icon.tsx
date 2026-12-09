import {
  Cable,
  Coffee,
  Flower2,
  Footprints,
  Headphones,
  Lamp,
  Shirt,
  ShoppingBag,
  Smartphone,
  type LucideIcon,
} from "lucide-react";

// Categories have no image in the API; known slugs get a fixed icon, anything else its initial.
const icons: Record<string, LucideIcon> = {
  "thoi-trang": Shirt,
  "ao-quan": Shirt,
  "giay-dep": Footprints,
  "tui-phu-kien": ShoppingBag,
  "dien-tu": Smartphone,
  "dien-thoai": Smartphone,
  "am-thanh": Headphones,
  "phu-kien-so": Cable,
  "nha-cua": Lamp,
  "coc-chen": Coffee,
  den: Lamp,
  "trang-tri": Flower2,
};

export function CategoryIcon({ slug, name, compact = false }: { slug: string; name: string; compact?: boolean }) {
  const Icon = icons[slug];
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand ${compact ? "size-8" : "size-12"}`}>
      {Icon ? (
        <Icon className={compact ? "size-4" : "size-6"} strokeWidth={1.75} />
      ) : (
        <span className={`font-semibold ${compact ? "text-sm" : "text-lg"}`}>{name.charAt(0).toLocaleUpperCase("vi")}</span>
      )}
    </span>
  );
}
