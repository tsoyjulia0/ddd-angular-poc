export interface CartLine {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

export function addToCart(lines: CartLine[], product: Omit<CartLine, 'quantity'>): CartLine[] {
  return lines.some((l) => l.productId === product.productId)
    ? lines.map((l) => (l.productId === product.productId ? { ...l, quantity: l.quantity + 1 } : l))
    : [...lines, { ...product, quantity: 1 }];
}

export const cartCount = (lines: CartLine[]): number => lines.reduce((sum, l) => sum + l.quantity, 0);
export const cartTotal = (lines: CartLine[]): number => lines.reduce((sum, l) => sum + l.quantity * l.price, 0);

export function findUnavailable(lines: CartLine[], stock: Map<number, number>): CartLine | undefined {
  return lines.find((l) => (stock.get(l.productId) ?? 0) < l.quantity);
}
