import { Component, input, output } from '@angular/core';
import type { Id } from '../../../../../../convex/_generated/dataModel';

export interface LedgerItem {
  id: Id<'ledgerItems'>;
  type: 'enrollment' | 'credit_memo';
  status: 'draft' | 'reserved' | 'secured' | 'verified' | 'cancelled';
  amount: number;
  description?: string;
  createdAt: number;
  verifiedAt?: number;
  session?: {
    id: Id<'sessions'>;
    name: string;
    startDate: string;
    endDate: string;
    basePrice: number;
  } | null;
  child?: {
    id: Id<'children'>;
    firstName: string;
    lastName: string;
  } | null;
  coupon?: {
    id: Id<'coupons'>;
    code: string;
    discountValue: number;
    discountType: 'fixed' | 'percentage';
  } | null;
}

@Component({
  selector: 'app-ledger-item-row',
  standalone: true,
  template: `
    <div class="flex items-center justify-between py-4 border-b border-gray-100 last:border-0">
      <div class="flex-1">
        <div class="flex items-center space-x-3">
          <span class="text-xl">
            {{ item().type === 'enrollment' ? '📅' : '🎟️' }}
          </span>
          <div>
            <div class="font-medium text-gray-900">
              {{ item().session?.name || item().description || 'Credit Memo' }}
            </div>
            @if (item().session) {
              <div class="text-sm text-gray-500">
                {{ formatDate(item().session!.startDate) }} - {{ formatDate(item().session!.endDate) }}
              </div>
            }
            @if (item().child) {
              <div class="text-sm text-gray-500">
                For: {{ item().child!.firstName }} {{ item().child!.lastName }}
              </div>
            }
            @if (item().coupon) {
              <div class="text-sm text-berry-600">
                Coupon: {{ item().coupon!.code }}
              </div>
            }
          </div>
        </div>
      </div>

      <div class="flex items-center space-x-4">
        <div class="text-right">
          <div class="font-semibold" [class]="isCredit() ? 'text-green-600' : 'text-gray-900'">
            {{ isCredit() ? '-' : '' }}\${{ Math.abs(item().amount).toFixed(2) }}
          </div>
          <div class="text-xs text-gray-500">
            {{ formatTimestamp(item().createdAt) }}
          </div>
        </div>

        <span [class]="getStatusBadgeClass()">
          {{ item().status.charAt(0).toUpperCase() + item().status.slice(1) }}
        </span>

        @if (showActions() && item().status === 'draft' && onRemove) {
          <button
            (click)="remove.emit(item().id)"
            class="text-gray-400 hover:text-red-600 transition-colors p-1"
            title="Remove"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        }
      </div>
    </div>
  `,
})
export class LedgerItemRowComponent {
  item = input.required<LedgerItem>();
  showActions = input(true);
  remove = output<Id<'ledgerItems'>>();

  Math = Math;

  onRemove = true; // For template check

  isCredit(): boolean {
    const i = this.item();
    return i.type === 'credit_memo' || i.amount < 0;
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  }

  formatTimestamp(timestamp: number): string {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  getStatusBadgeClass(): string {
    const styles: Record<string, string> = {
      draft: 'bg-yellow-100 text-yellow-800',
      reserved: 'bg-orange-100 text-orange-800',
      secured: 'bg-blue-100 text-blue-800',
      verified: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    const status = this.item().status;
    return `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-800'}`;
  }
}
