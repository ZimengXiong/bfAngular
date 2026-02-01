import { Component, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { injectMutation, injectAuth } from 'convex-angular';
import { api } from '../../../../../../convex/_generated/api';

@Component({
  selector: 'app-coupon-input',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="bg-white rounded-xl shadow-md p-4">
      <h3 class="font-medium text-gray-900 mb-3">Have a Coupon?</h3>

      @if (error()) {
        <div class="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2 rounded-lg mb-3">
          {{ error() }}
        </div>
      }

      @if (success()) {
        <div class="bg-green-50 border border-green-200 text-green-600 text-sm px-3 py-2 rounded-lg mb-3">
          {{ success() }}
        </div>
      }

      <form (ngSubmit)="handleSubmit()" class="flex gap-2">
        <input
          type="text"
          [(ngModel)]="code"
          name="code"
          placeholder="Enter code"
          class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-berry-500 focus:border-berry-500 outline-none uppercase"
          (input)="onCodeInput($event)"
        />
        <button
          type="submit"
          [disabled]="!code.trim() || isLoading()"
          class="bg-berry-600 hover:bg-berry-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
        >
          {{ isLoading() ? '...' : 'Apply' }}
        </button>
      </form>
    </div>
  `,
})
export class CouponInputComponent {
  applied = output();

  private auth = injectAuth();
  private claimCouponMutation = injectMutation(api.coupons.claimCoupon);

  code = '';
  isLoading = signal(false);
  error = signal('');
  success = signal('');

  onCodeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.code = input.value.toUpperCase();
  }

  async handleSubmit(): Promise<void> {
    if (!this.auth.isAuthenticated() || !this.code.trim()) return;

    this.error.set('');
    this.success.set('');
    this.isLoading.set(true);

    try {
      const result = await this.claimCouponMutation.mutate({ code: this.code.trim() });
      this.success.set(`Coupon applied! You saved $${result.discountAmount.toFixed(2)}`);
      this.code = '';
      this.applied.emit();
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to apply coupon');
    } finally {
      this.isLoading.set(false);
    }
  }
}
