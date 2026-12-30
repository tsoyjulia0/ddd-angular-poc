import { EnvironmentProviders, Injectable, Injector, Provider, Type, computed, inject, provideAppInitializer, signal } from '@angular/core';
import {
  CUSTOMER_DIRECTORY,
  CustomerDirectoryPort,
  PRODUCT_AVAILABILITY,
  ProductAvailabilityPort,
  SESSION,
  SessionPort,
  WIDGET_LOADER,
  WidgetMap,
  WidgetName,
} from '@contracts';
import { from, switchMap } from 'rxjs';
import { domains } from './domain-loaders';

/** Synchronous view of the session; the auth context is attached at start-up. */
@Injectable({ providedIn: 'root' })
class SessionGateway implements SessionPort {
  private readonly source = signal<SessionPort | null>(null);
  readonly user = computed(() => this.source()?.user() ?? null);
  readonly token = computed(() => this.source()?.token() ?? null);

  attach(source: SessionPort): void {
    this.source.set(source);
  }

  logout(): void {
    this.source()?.logout();
  }
}

const customerDirectory = (): CustomerDirectoryPort => {
  const injector = inject(Injector);
  return {
    getContact: (id) => from(domains.users()).pipe(switchMap((m) => injector.get(m.CustomerDirectoryAdapter).getContact(id))),
  };
};

const productAvailability = (): ProductAvailabilityPort => {
  const injector = inject(Injector);
  return {
    getStock: (ids) => from(domains.catalog()).pipe(switchMap((m) => injector.get(m.ProductAvailabilityAdapter).getStock(ids))),
  };
};

async function loadWidget(name: WidgetName): Promise<Type<unknown>> {
  const widgets: WidgetMap = name.startsWith('orders.') ? (await domains.orders()).widgets : (await domains.catalog()).widgets;
  return widgets[name]!;
}

/** The only place where contracts are bound to the contexts that implement them. */
export function provideDomainContracts(): (Provider | EnvironmentProviders)[] {
  return [
    { provide: SESSION, useExisting: SessionGateway },
    { provide: CUSTOMER_DIRECTORY, useFactory: customerDirectory },
    { provide: PRODUCT_AVAILABILITY, useFactory: productAvailability },
    { provide: WIDGET_LOADER, useValue: loadWidget },
    provideAppInitializer(async () => {
      const gateway = inject(SessionGateway);
      const injector = inject(Injector);
      gateway.attach(injector.get((await domains.auth()).SessionAdapter));
    }),
  ];
}
