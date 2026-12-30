import { InjectionToken, Type } from '@angular/core';

/** UI fragments that a context offers to pages owned by other contexts. */
export type WidgetName =
  | 'orders.add-to-cart'
  | 'orders.cart-badge'
  | 'orders.summary'
  | 'orders.purchase-note'
  | 'orders.customer-total'
  | 'catalog.recommendations';

export type WidgetMap = Partial<Record<WidgetName, Type<unknown>>>;

export const WIDGET_LOADER = new InjectionToken<(name: WidgetName) => Promise<Type<unknown>>>('WIDGET_LOADER');
