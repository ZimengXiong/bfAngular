import { Component } from '@angular/core';
import { HeaderComponent } from '../../../layout/header/header.component';
import { FooterComponent } from '../../../layout/footer/footer.component';
import { FloatingActionButtonComponent } from '../../../layout/floating-action-button/floating-action-button.component';
import { LedgerViewComponent } from '../../components/ledger-view/ledger-view.component';
import { CouponInputComponent } from '../../../coupons/components/coupon-input/coupon-input.component';

@Component({
  selector: 'app-my-ledger',
  standalone: true,
  imports: [
    HeaderComponent,
    FooterComponent,
    FloatingActionButtonComponent,
    LedgerViewComponent,
    CouponInputComponent,
  ],
  template: `
    <div class="min-h-screen flex flex-col">
      <app-header />
      <main class="flex-1 py-8">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="mb-8">
            <h1 class="text-3xl font-bold text-gray-900">My Ledger</h1>
            <p class="text-gray-600 mt-2">
              View your enrollments, balance, and payment history.
            </p>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div class="lg:col-span-3">
              <app-ledger-view />
            </div>
            <div class="space-y-6">
              <app-coupon-input />
            </div>
          </div>
        </div>
      </main>
      <app-footer />
      <app-floating-action-button />
    </div>
  `,
})
export class MyLedgerComponent {}
