import { WidgetMap } from '@contracts';
import { RecommendationsWidget } from './presentation/recommendations.widget';

export { CatalogFacade as ProductAvailabilityAdapter } from './application/catalog.facade';
export { routes } from './catalog.routes';
export const widgets: WidgetMap = { 'catalog.recommendations': RecommendationsWidget };
