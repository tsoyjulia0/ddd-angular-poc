export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  stock: number;
  description: string;
}

export function categoriesOf(products: Product[]): string[] {
  return [...new Set(products.map((p) => p.category))];
}

export function filterProducts(products: Product[], query: string, category: string): Product[] {
  return products
    .filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
    .filter((p) => !category || p.category === category);
}
