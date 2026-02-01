import { Component, input, computed } from '@angular/core';
import { TIERED_DISCOUNTS } from '../../../../../../convex/constants';

@Component({
  selector: 'app-discount-breakdown',
  standalone: true,
  template: `
    <div class="bg-white rounded-xl shadow-md p-6">
      <h3 class="text-lg font-bold text-gray-900 mb-4">Multi-Week Savings</h3>
      <p class="text-gray-600 text-sm mb-4">
        The more weeks you enroll, the more you save! Discounts apply automatically.
      </p>

      <div class="space-y-2">
        @for (tier of discountTiers(); track tier.weeks) {
          <div
            [class]="getTierClass(tier.weeks)"
          >
            <div class="flex items-center space-x-2">
              @if (isActive(tier.weeks)) {
                <span class="text-green-500">✓</span>
              }
              <span [class]="isActive(tier.weeks) ? 'font-medium text-green-700' : 'text-gray-700'">
                {{ tier.weeks }} weeks
              </span>
            </div>
            <span [class]="isActive(tier.weeks) ? 'font-bold text-green-600' : 'font-medium text-gray-600'">
              \${{ tier.discount }} off
            </span>
          </div>
        }
      </div>

      @if (currentWeeks() > 0 && currentWeeks() < 12) {
        <div class="mt-4 p-3 bg-berry-50 rounded-lg">
          <p class="text-berry-700 text-sm">
            <strong>Tip:</strong> Add {{ weeksToNextDiscount() }} more week{{ weeksToNextDiscount() > 1 ? 's' : '' }} to unlock your next discount!
          </p>
        </div>
      }
    </div>
  `,
})
export class DiscountBreakdownComponent {
  currentWeeks = input.required<number>();

  discountTiers = computed(() => {
    return Object.entries(TIERED_DISCOUNTS).map(([weeks, discount]) => ({
      weeks: parseInt(weeks),
      discount,
    }));
  });

  weeksToNextDiscount = computed(() => {
    const weeks = this.currentWeeks();
    if (weeks < 3) return 3 - weeks;
    return 1;
  });

  isActive(tierWeeks: number): boolean {
    return this.currentWeeks() >= tierWeeks;
  }

  isNext(tierWeeks: number): boolean {
    return this.currentWeeks() === tierWeeks - 1;
  }

  getTierClass(tierWeeks: number): string {
    const baseClass = 'flex justify-between items-center p-3 rounded-lg transition-colors';
    if (this.isActive(tierWeeks)) {
      return `${baseClass} bg-green-50 border border-green-200`;
    }
    if (this.isNext(tierWeeks)) {
      return `${baseClass} bg-yellow-50 border border-yellow-200`;
    }
    return `${baseClass} bg-gray-50`;
  }
}
