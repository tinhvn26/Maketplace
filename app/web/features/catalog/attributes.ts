// Attribute keys are free-form in the API; the common ones get Vietnamese labels.
const labels: Record<string, string> = {
  size: "Kích cỡ",
  color: "Màu",
  storage: "Dung lượng",
  material: "Chất liệu",
  capacity: "Dung tích",
  variant: "Phân loại", // VARIANT_NAME_KEY in lib/variants.ts
};

export function attributeLabel(key: string): string {
  return labels[key] ?? key.charAt(0).toLocaleUpperCase("vi") + key.slice(1);
}
