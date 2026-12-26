import { generateProductSKU, generateSKU, getDefaultPriceByCondition, isValidSKU } from "../src/utils/skuGenerator";

describe("SKU generation", () => {
  it("builds a valid SKU from category and product names", () => {
    const sku = generateProductSKU("Ethnic Wear", "Vintage Cotton Kurta");
    expect(sku).toMatch(/^ETH-VIN-COT-\d{4}$/);
    expect(isValidSKU(sku)).toBe(true);
  });

  it("uses the given id", () => {
    expect(generateSKU("ETH", "VIN-COT", "0042")).toBe("ETH-VIN-COT-0042");
  });

  it("rejects malformed SKUs", () => {
    expect(isValidSKU("eth-vin-cot-1")).toBe(false);
  });
});

describe("default prices", () => {
  it("prices by condition, with a default for unknown ones", () => {
    expect(getDefaultPriceByCondition("LIKE_NEW")).toBe(30);
    expect(getDefaultPriceByCondition("SOMETHING")).toBe(15);
  });
});
