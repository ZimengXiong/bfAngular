import { Component, input, computed } from '@angular/core';

export interface BalanceBreakdown {
  grossTuition: number;
  totalDiscounts: number;
  totalCredits: number;
  totalPaid: number;
  pendingPayments: number;
  balanceDue: number;
  tieredDiscount: number;
  returningCredit: number;
  siblingCredit: number;
  earlyBirdCredit: number;
  couponCredits: number;
  weekCount: number;
  draftWeekCount: number;
  reservedWeekCount: number;
  securedWeekCount: number;
  verifiedWeekCount: number;
  hasEarlyBirdEligible: boolean;
  isReturning: boolean;
  hasSiblings: boolean;
}

@Component({
  selector: 'app-balance-summary',
  standalone: true,
  template: `
    @if (!balance()) {
      <div class="bg-white rounded-xl shadow-md p-6 animate-pulse">
        <div class="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div class="space-y-3">
          <div class="h-4 bg-gray-200 rounded"></div>
          <div class="h-4 bg-gray-200 rounded"></div>
          <div class="h-4 bg-gray-200 rounded"></div>
        </div>
      </div>
    } @else {
      <div class="bg-white rounded-xl shadow-md p-6">
        <h3 class="text-lg font-bold text-gray-900 mb-4">Balance Summary</h3>

        <div class="space-y-3">
          <div class="flex justify-between">
            <span class="text-gray-600">Gross Tuition ({{ balance()!.weekCount }} weeks)</span>
            <span class="font-medium">{{ formatCurrency(balance()!.grossTuition) }}</span>
          </div>

          @if (hasAnyDiscounts()) {
            <div class="border-t pt-3">
              <div class="text-sm font-medium text-gray-500 mb-2">Discounts & Credits</div>

              @if (balance()!.tieredDiscount > 0) {
                <div class="flex justify-between text-green-600 text-sm">
                  <span>Multi-Week Discount</span>
                  <span>-{{ formatCurrency(balance()!.tieredDiscount) }}</span>
                </div>
              }

              @if (balance()!.returningCredit > 0) {
                <div class="flex justify-between text-green-600 text-sm">
                  <span>Returning Camper Credit</span>
                  <span>-{{ formatCurrency(balance()!.returningCredit) }}</span>
                </div>
              }

              @if (balance()!.siblingCredit > 0) {
                <div class="flex justify-between text-green-600 text-sm">
                  <span>Sibling Discount</span>
                  <span>-{{ formatCurrency(balance()!.siblingCredit) }}</span>
                </div>
              }

              @if (balance()!.earlyBirdCredit > 0) {
                <div class="flex justify-between text-green-600 text-sm">
                  <span>Early Bird Discount (5%)</span>
                  <span>-{{ formatCurrency(balance()!.earlyBirdCredit) }}</span>
                </div>
              }

              @if (balance()!.couponCredits > 0) {
                <div class="flex justify-between text-green-600 text-sm">
                  <span>Coupon Credits</span>
                  <span>-{{ formatCurrency(balance()!.couponCredits) }}</span>
                </div>
              }
            </div>
          }

          @if (balance()!.totalPaid > 0 || balance()!.pendingPayments > 0) {
            <div class="border-t pt-3 space-y-1">
              @if (balance()!.totalPaid > 0) {
                <div class="flex justify-between text-green-600">
                  <span>Verified Payments</span>
                  <span>-{{ formatCurrency(balance()!.totalPaid) }}</span>
                </div>
              }
              @if (balance()!.pendingPayments > 0) {
                <div class="flex justify-between text-blue-600">
                  <span>Pending Verification</span>
                  <span>-{{ formatCurrency(balance()!.pendingPayments) }}</span>
                </div>
              }
            </div>
          }

          <div class="flex justify-between text-xl font-bold border-t pt-3">
            <span>Balance Due</span>
            <span [class]="balance()!.balanceDue > 0 ? 'text-berry-600' : 'text-green-600'">
              {{ formatCurrency(balance()!.balanceDue) }}
            </span>
          </div>
        </div>

        <!-- Status breakdown -->
        <div class="mt-6 pt-4 border-t">
          <div class="grid grid-cols-4 gap-2 text-center text-sm">
            <div>
              <div class="font-medium text-gray-600">{{ balance()!.draftWeekCount }}</div>
              <div class="text-gray-500 text-xs">Cart</div>
            </div>
            <div>
              <div class="font-medium text-orange-600">{{ balance()!.reservedWeekCount }}</div>
              <div class="text-gray-500 text-xs">Reserved</div>
            </div>
            <div>
              <div class="font-medium text-blue-600">{{ balance()!.securedWeekCount }}</div>
              <div class="text-gray-500 text-xs">Paid</div>
            </div>
            <div>
              <div class="font-medium text-green-600">{{ balance()!.verifiedWeekCount }}</div>
              <div class="text-gray-500 text-xs">Confirmed</div>
            </div>
          </div>
        </div>

        <!-- Active discounts info -->
        @if (balance()!.isReturning || balance()!.hasSiblings || balance()!.hasEarlyBirdEligible) {
          <div class="mt-4 pt-4 border-t">
            <div class="text-sm text-gray-500">Active discounts:</div>
            <div class="flex flex-wrap gap-2 mt-2">
              @if (balance()!.isReturning) {
                <span class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                  Returning Camper (\$25/week)
                </span>
              }
              @if (balance()!.hasSiblings) {
                <span class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                  Sibling Discount (\$15/week)
                </span>
              }
              @if (balance()!.hasEarlyBirdEligible) {
                <span class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">
                  Early Bird (5% off)
                </span>
              }
            </div>
          </div>
        }
      </div>
    }
  `,
})
export class BalanceSummaryComponent {
  balance = input.required<BalanceBreakdown | null>();

  hasAnyDiscounts = computed(() => {
    const b = this.balance();
    if (!b) return false;
    return (
      b.tieredDiscount > 0 ||
      b.returningCredit > 0 ||
      b.siblingCredit > 0 ||
      b.earlyBirdCredit > 0 ||
      b.couponCredits > 0
    );
  });

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  }
}
