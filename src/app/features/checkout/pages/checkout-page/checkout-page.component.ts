import { Component } from '@angular/core';
import { HeaderComponent } from '../../../layout/header/header.component';
import { FooterComponent } from '../../../layout/footer/footer.component';
import { CheckoutFlowComponent } from '../../components/checkout-flow/checkout-flow.component';

@Component({
  selector: 'app-checkout-page',
  standalone: true,
  imports: [HeaderComponent, FooterComponent, CheckoutFlowComponent],
  template: `
    <div class="min-h-screen flex flex-col">
      <app-header />
      <main class="flex-1 py-8">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="mb-8">
            <h1 class="text-3xl font-bold text-gray-900">Checkout</h1>
            <p class="text-gray-600 mt-2">
              Complete your registration in a few easy steps.
            </p>
          </div>

          <app-checkout-flow />
        </div>
      </main>
      <app-footer />
    </div>
  `,
})
export class CheckoutPageComponent {}
