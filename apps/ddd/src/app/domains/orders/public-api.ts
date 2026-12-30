import { WidgetMap } from '@contracts';
import { AddToCartWidget } from './presentation/widgets/add-to-cart.widget';
import { CartBadgeWidget } from './presentation/widgets/cart-badge.widget';
import { CustomerTotalWidget } from './presentation/widgets/customer-total.widget';
import { OrderSummaryWidget } from './presentation/widgets/order-summary.widget';
import { PurchaseNoteWidget } from './presentation/widgets/purchase-note.widget';

export { routes } from './orders.routes';
export const widgets: WidgetMap = {
  'orders.add-to-cart': AddToCartWidget,
  'orders.cart-badge': CartBadgeWidget,
  'orders.customer-total': CustomerTotalWidget,
  'orders.purchase-note': PurchaseNoteWidget,
  'orders.summary': OrderSummaryWidget,
};
