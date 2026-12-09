export type ProductId = "SAMBAR" | "RASAM" | "GUN_POWDER";

export interface ProductConfig {
  id: ProductId;
  name: string;
  shortName: string;
  description: string;
  defaultUnit: "kg";
}

export const PRODUCTS = {
  SAMBAR: {
    id: "SAMBAR",
    name: "Signature Udupi Sambar Powder",
    shortName: "Sambar Powder",
    description: "House sambar spice blend",
    defaultUnit: "kg",
  },
  RASAM: {
    id: "RASAM",
    name: "Signature Udupi Rasam Powder",
    shortName: "Rasam Powder",
    description: "House rasam spice blend",
    defaultUnit: "kg",
  },
  GUN_POWDER: {
    id: "GUN_POWDER",
    name: "Signature Udupi Gun Powder",
    shortName: "Gun Powder",
    description: "Traditional lentil and spice condiment blend",
    defaultUnit: "kg",
  },
} satisfies Record<ProductId, ProductConfig>;

export const PRODUCT_LIST = Object.values(PRODUCTS);

export function getProduct(productId: ProductId): ProductConfig {
  return PRODUCTS[productId];
}
