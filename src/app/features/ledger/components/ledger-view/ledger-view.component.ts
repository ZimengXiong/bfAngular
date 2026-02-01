import { Component, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LedgerService } from '../../../../core/services/ledger.service';
import { LedgerItemRowComponent, LedgerItem } from '../ledger-item-row/ledger-item-row.component';
import { BalanceSummaryComponent, BalanceBreakdown } from '../balance-summary/balance-summary.component';
import { DiscountBreakdownComponent } from '../discount-breakdown/discount-breakdown.component';
import type { Id } from '../../../../../../convex/_generated/dataModel';

@Component({
  selector: 'app-ledger-view',
  standalone: true,
  imports: [RouterLink, LedgerItemRowComponent, BalanceSummaryComponent, DiscountBreakdownComponent],
  template: `
    @if (isLoading()) {
      <div class="animate-pulse space-y-4">
        <div class="bg-white rounded-xl shadow-md p-6 h-64"></div>
        <div class="bg-white rounded-xl shadow-md p-6 h-48"></div>
      </div>
    } @else {
      <div class="space-y-6">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2 space-y-6">
            <!-- Draft Items -->
            @if (draftItems().length > 0) {
              <div class="bg-white rounded-xl shadow-md p-6">
                <div class="flex justify-between items-center mb-4">
                  <h3 class="text-lg font-bold text-gray-900">
                    Draft ({{ draftItems().length }})
                  </h3>
                  <a
                    routerLink="/checkout"
                    class="bg-berry-600 hover:bg-berry-700 text-white px-4 py-2 rounded-lg transition-colors text-sm"
                  >
                    Proceed to Checkout
                  </a>
                </div>
                <div class="divide-y">
                  @for (item of draftItems(); track item.id) {
                    <app-ledger-item-row
                      [item]="item"
                      (remove)="handleRemove($event)"
                    />
                  }
                </div>
              </div>
            }

            <!-- Secured Items -->
            @if (securedItems().length > 0) {
              <div class="bg-white rounded-xl shadow-md p-6">
                <h3 class="text-lg font-bold text-gray-900 mb-4">
                  Pending Verification ({{ securedItems().length }})
                </h3>
                <p class="text-sm text-blue-600 mb-4">
                  These items are secured and awaiting admin verification of your payment.
                </p>
                <div class="divide-y">
                  @for (item of securedItems(); track item.id) {
                    <app-ledger-item-row [item]="item" [showActions]="false" />
                  }
                </div>
              </div>
            }

            <!-- Verified Items -->
            @if (verifiedItems().length > 0) {
              <div class="bg-white rounded-xl shadow-md p-6">
                <h3 class="text-lg font-bold text-gray-900 mb-4">
                  Confirmed Enrollments ({{ verifiedItems().length }})
                </h3>
                <div class="divide-y">
                  @for (item of verifiedItems(); track item.id) {
                    <app-ledger-item-row [item]="item" [showActions]="false" />
                  }
                </div>
              </div>
            }

            <!-- Empty State -->
            @if (!hasItems()) {
              <div class="bg-white rounded-xl shadow-md p-12 text-center">
                <span class="text-6xl">📋</span>
                <h3 class="text-xl font-semibold text-gray-900 mt-4">
                  Your Ledger is Empty
                </h3>
                <p class="text-gray-600 mt-2">
                  Browse our camp sessions and add them to your ledger to get started.
                </p>
                <a
                  routerLink="/sessions"
                  class="inline-block mt-6 bg-berry-600 hover:bg-berry-700 text-white px-6 py-3 rounded-lg transition-colors"
                >
                  Browse Sessions
                </a>
              </div>
            }
          </div>

          <div class="space-y-6">
            <app-balance-summary [balance]="balance()" />
            @if (balance() && balance()!.weekCount > 0) {
              <app-discount-breakdown [currentWeeks]="balance()!.weekCount" />
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class LedgerViewComponent {
  private ledgerService = inject(LedgerService);

  items = computed(() => this.ledgerService.items() as LedgerItem[]);
  balance = computed(() => this.ledgerService.balance() as BalanceBreakdown | null);
  isLoading = computed(() => this.ledgerService.isLoading());

  draftItems = computed(() => this.items().filter(i => i.status === 'draft'));
  securedItems = computed(() => this.items().filter(i => i.status === 'secured'));
  verifiedItems = computed(() => this.items().filter(i => i.status === 'verified'));
  hasItems = computed(() => this.items().length > 0);

  async handleRemove(itemId: Id<'ledgerItems'>): Promise<void> {
    await this.ledgerService.removeFromLedger(itemId);
  }
}
