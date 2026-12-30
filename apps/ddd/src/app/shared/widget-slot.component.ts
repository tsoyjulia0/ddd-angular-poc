import { NgComponentOutlet } from '@angular/common';
import { Component, Type, effect, inject, input, signal } from '@angular/core';
import { WIDGET_LOADER, WidgetName } from '@contracts';

/** Renders a widget of another context without importing that context. */
@Component({
  selector: 'app-widget-slot',
  imports: [NgComponentOutlet],
  template: `@if (component(); as c) { <ng-container *ngComponentOutlet="c; inputs: inputs()" /> }`,
})
export class WidgetSlotComponent {
  readonly name = input.required<WidgetName>();
  readonly inputs = input<Record<string, unknown>>({});
  private readonly load = inject(WIDGET_LOADER);
  protected readonly component = signal<Type<unknown> | null>(null);

  constructor() {
    effect(() => {
      this.load(this.name()).then((component) => this.component.set(component));
    });
  }
}
