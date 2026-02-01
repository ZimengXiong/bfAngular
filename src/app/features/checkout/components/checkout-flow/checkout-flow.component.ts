import { Component, inject, signal, computed, effect } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { injectMutation, injectAuth } from 'convex-angular';
import { api } from '../../../../../../convex/_generated/api';
import { DEPOSIT_PER_WEEK } from '../../../../../../convex/constants';
import { LedgerService } from '../../../../core/services/ledger.service';
import { LedgerItemRowComponent, LedgerItem } from '../../../ledger/components/ledger-item-row/ledger-item-row.component';
import { BalanceSummaryComponent, BalanceBreakdown } from '../../../ledger/components/balance-summary/balance-summary.component';
import { LiabilityModalComponent } from '../liability-modal/liability-modal.component';
import { FinancialTermsModalComponent } from '../financial-terms-modal/financial-terms-modal.component';
import { ReceiptUploadComponent } from '../receipt-upload/receipt-upload.component';
import { PaymentConfirmationComponent } from '../payment-confirmation/payment-confirmation.component';
import type { Id } from '../../../../../../convex/_generated/dataModel';

type Step = 'review' | 'liability' | 'financial' | 'method' | 'payment' | 'confirmation';
type PaymentMethod = 'zelle' | 'cash' | null;

interface ReservationData {
  reservedItems: Id<'ledgerItems'>[];
  depositAmount: number;
  expiresAt: number;
  paymentMethod: 'zelle' | 'cash';
}

@Component({
  selector: 'app-checkout-flow',
  standalone: true,
  imports: [
    RouterLink,
    LedgerItemRowComponent,
    BalanceSummaryComponent,
    LiabilityModalComponent,
    FinancialTermsModalComponent,
    ReceiptUploadComponent,
    PaymentConfirmationComponent,
  ],
  template: `
    @if (isLoading()) {
      <div class="animate-pulse space-y-4">
        <div class="bg-white rounded-xl shadow-md p-6 h-64"></div>
      </div>
    } @else if (checkoutItems().length === 0) {
      <div class="bg-white rounded-xl shadow-md p-12 text-center">
        <span class="text-6xl">🛒</span>
        <h2 class="text-xl font-semibold text-gray-900 mt-4">No Items to Checkout</h2>
        <p class="text-gray-600 mt-2">Add some sessions to your cart first.</p>
        <a
          routerLink="/sessions"
          class="inline-block mt-6 bg-berry-600 hover:bg-berry-700 text-white px-6 py-3 rounded-lg transition-colors"
        >
          Browse Sessions
        </a>
      </div>
    } @else if (step() === 'confirmation') {
      <app-payment-confirmation />
    } @else {
      <div class="space-y-6">
        <!-- Progress Steps -->
        <div class="bg-white rounded-xl shadow-md p-4">
          <div class="flex justify-between items-center">
            @for (label of stepLabels; track label; let i = $index) {
              <div class="flex items-center" [class.flex-1]="i < 4">
                <div
                  class="w-8 h-8 rounded-full flex items-center justify-center font-medium text-sm"
                  [class]="getStepClass(i)"
                >
                  {{ isStepComplete(i) ? '✓' : i + 1 }}
                </div>
                <span
                  class="ml-2 hidden sm:block text-sm"
                  [class]="isStepActive(i) ? 'font-medium text-gray-900' : 'text-gray-500'"
                >
                  {{ label }}
                </span>
                @if (i < 4) {
                  <div
                    class="flex-1 h-1 mx-2 sm:mx-4"
                    [class]="isStepComplete(i) ? 'bg-green-500' : 'bg-gray-200'"
                  ></div>
                }
              </div>
            }
          </div>
        </div>

        <!-- Reservation Timer -->
        @if (reservation() && timeLeft() !== null) {
          <div [class]="timeLeft()! < 300000 ? 'bg-red-50 border border-red-200' : 'bg-blue-50 border border-blue-200'"
               class="rounded-lg p-4 flex items-center justify-between">
            <div class="flex items-center">
              <span class="text-2xl mr-3">⏱️</span>
              <div>
                <p [class]="timeLeft()! < 300000 ? 'text-red-800' : 'text-blue-800'" class="font-medium">
                  Spots Reserved
                </p>
                <p [class]="timeLeft()! < 300000 ? 'text-red-600' : 'text-blue-600'" class="text-sm">
                  Complete payment to secure your registration
                </p>
              </div>
            </div>
            <div [class]="timeLeft()! < 300000 ? 'text-red-600' : 'text-blue-600'"
                 class="text-2xl font-mono font-bold">
              {{ formatTime(timeLeft()!) }}
            </div>
          </div>
        }

        @if (error()) {
          <div class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
            {{ error() }}
          </div>
        }

        <!-- Review Step -->
        @if (step() === 'review') {
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div class="lg:col-span-2">
              <div class="bg-white rounded-xl shadow-md p-6">
                <h2 class="text-xl font-bold text-gray-900 mb-4">Review Your Order</h2>
                <div class="divide-y">
                  @for (item of checkoutItems(); track item.id) {
                    <app-ledger-item-row
                      [item]="item"
                      [showActions]="item.status === 'draft'"
                      (remove)="handleRemove($event)"
                    />
                  }
                  @for (item of draftCredits(); track item.id) {
                    <app-ledger-item-row
                      [item]="item"
                      (remove)="handleRemove($event)"
                    />
                  }
                </div>

                <div class="mt-6 flex justify-between">
                  <a
                    routerLink="/sessions"
                    class="text-berry-600 hover:text-berry-700 font-medium"
                  >
                    ← Add More Sessions
                  </a>
                  <button
                    (click)="step.set('liability')"
                    class="bg-berry-600 hover:bg-berry-700 text-white px-6 py-2 rounded-lg transition-colors"
                  >
                    Continue to Checkout
                  </button>
                </div>
              </div>
            </div>

            <div>
              <app-balance-summary [balance]="balance()" />
            </div>
          </div>
        }

        <!-- Method Step -->
        @if (step() === 'method') {
          <div class="max-w-2xl mx-auto">
            <div class="bg-white rounded-xl shadow-md p-6">
              <h2 class="text-xl font-bold text-gray-900 mb-2">Select Payment Method</h2>
              <p class="text-gray-600 mb-6">
                Choose how you'd like to pay for {{ weekCount() }} week{{ weekCount() > 1 ? 's' : '' }} of camp.
              </p>

              <div class="space-y-4">
                <!-- Zelle Option -->
                <button
                  (click)="handleSelectPaymentMethod('zelle')"
                  [disabled]="isReserving()"
                  class="w-full text-left border-2 border-gray-200 rounded-xl p-6 hover:border-berry-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div class="flex items-start justify-between">
                    <div>
                      <h3 class="text-lg font-semibold text-gray-900 flex items-center">
                        <span class="text-2xl mr-3">💸</span>
                        Pay Full Amount via Zelle
                      </h3>
                      <p class="text-gray-600 mt-2 ml-9">
                        Pay the full balance now via Zelle for immediate confirmation.
                      </p>
                      <ul class="mt-3 ml-9 text-sm text-gray-500 space-y-1">
                        <li>✓ Fastest confirmation</li>
                        <li>✓ Pay everything at once</li>
                      </ul>
                    </div>
                    <div class="text-right">
                      <div class="text-2xl font-bold text-berry-600">
                        \${{ fullAmount().toFixed(2) }}
                      </div>
                      <div class="text-sm text-gray-500">due now</div>
                    </div>
                  </div>
                </button>

                <!-- Cash Option -->
                <button
                  (click)="handleSelectPaymentMethod('cash')"
                  [disabled]="isReserving()"
                  class="w-full text-left border-2 border-gray-200 rounded-xl p-6 hover:border-berry-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div class="flex items-start justify-between">
                    <div>
                      <h3 class="text-lg font-semibold text-gray-900 flex items-center">
                        <span class="text-2xl mr-3">💵</span>
                        Pay Deposit + Cash Later
                      </h3>
                      <p class="text-gray-600 mt-2 ml-9">
                        Pay \${{ DEPOSIT_PER_WEEK }}/week deposit via Zelle now, settle the rest in cash.
                      </p>
                      <ul class="mt-3 ml-9 text-sm text-gray-500 space-y-1">
                        <li>✓ Lower upfront payment</li>
                        <li>✓ Pay remaining balance in cash before camp starts</li>
                      </ul>
                    </div>
                    <div class="text-right">
                      <div class="text-2xl font-bold text-berry-600">
                        \${{ depositAmount().toFixed(2) }}
                      </div>
                      <div class="text-sm text-gray-500">due now</div>
                      <div class="text-sm text-gray-400 mt-1">
                        +\${{ (fullAmount() - depositAmount()).toFixed(2) }} later
                      </div>
                    </div>
                  </div>
                </button>
              </div>

              @if (isReserving()) {
                <div class="mt-4 text-center text-gray-600">
                  <span class="animate-pulse">Reserving your spots...</span>
                </div>
              }

              <div class="mt-6 pt-4 border-t">
                <button
                  (click)="step.set('financial')"
                  class="text-gray-500 hover:text-gray-700"
                >
                  ← Back to Terms
                </button>
              </div>
            </div>
          </div>
        }

        <!-- Payment Step -->
        @if (step() === 'payment') {
          <app-receipt-upload
            [ledgerItemIds]="allItemIds()"
            [totalAmount]="amountDueNow()"
            [paymentMethod]="paymentMethod()!"
            [fullAmount]="fullAmount()"
            [depositAmount]="depositAmount()"
            (success)="step.set('confirmation')"
            (cancel)="cancelPayment()"
          />
        }

        <!-- Modals -->
        <app-liability-modal
          [isOpen]="step() === 'liability'"
          (accept)="step.set('financial')"
          (decline)="step.set('review')"
        />

        <app-financial-terms-modal
          [isOpen]="step() === 'financial'"
          [depositAmount]="DEPOSIT_PER_WEEK"
          (accept)="step.set('method')"
          (decline)="step.set('review')"
        />
      </div>
    }
  `,
})
export class CheckoutFlowComponent {
  private router = inject(Router);
  private auth = injectAuth();
  private ledgerService = inject(LedgerService);
  private reserveItemsMutation = injectMutation(api.ledgerItems.reserveItems);

  DEPOSIT_PER_WEEK = DEPOSIT_PER_WEEK;

  step = signal<Step>('review');
  paymentMethod = signal<PaymentMethod>(null);
  reservation = signal<ReservationData | null>(null);
  isReserving = signal(false);
  error = signal('');
  timeLeft = signal<number | null>(null);

  stepLabels = ['Review', 'Liability', 'Terms', 'Method', 'Payment'];
  steps: Step[] = ['review', 'liability', 'financial', 'method', 'payment'];

  items = computed(() => this.ledgerService.items() as LedgerItem[]);
  balance = computed(() => this.ledgerService.balance() as BalanceBreakdown | null);
  isLoading = computed(() => this.ledgerService.isLoading());

  draftItems = computed(() => this.items().filter(i => i.status === 'draft' && i.type === 'enrollment'));
  reservedItems = computed(() => this.items().filter(i => i.status === 'reserved' && i.type === 'enrollment'));
  draftCredits = computed(() => this.items().filter(i => i.status === 'draft' && i.type === 'credit_memo'));

  checkoutItems = computed(() => {
    const draft = this.draftItems();
    return draft.length > 0 ? draft : this.reservedItems();
  });

  weekCount = computed(() => this.checkoutItems().length);
  depositAmount = computed(() => this.weekCount() * DEPOSIT_PER_WEEK);
  fullAmount = computed(() => this.balance()?.balanceDue ?? 0);

  allItemIds = computed(() => {
    return [...this.checkoutItems(), ...this.draftCredits()].map(i => i.id);
  });

  amountDueNow = computed(() => {
    return this.paymentMethod() === 'cash' ? this.depositAmount() : this.fullAmount();
  });

  private timerInterval: any = null;

  constructor() {
    // Countdown timer effect
    effect(() => {
      const res = this.reservation();
      if (!res) {
        this.timeLeft.set(null);
        if (this.timerInterval) {
          clearInterval(this.timerInterval);
          this.timerInterval = null;
        }
        return;
      }

      const updateTimer = () => {
        const remaining = Math.max(0, res.expiresAt - Date.now());
        this.timeLeft.set(remaining);

        if (remaining === 0) {
          this.reservation.set(null);
          this.step.set('review');
          this.error.set('Your reservation has expired. Please try again.');
        }
      };

      updateTimer();
      this.timerInterval = setInterval(updateTimer, 1000);
    });
  }

  getStepClass(index: number): string {
    if (this.isStepComplete(index)) {
      return 'bg-green-500 text-white';
    }
    if (this.isStepActive(index)) {
      return 'bg-berry-600 text-white';
    }
    return 'bg-gray-200 text-gray-500';
  }

  isStepActive(index: number): boolean {
    return index === this.steps.indexOf(this.step());
  }

  isStepComplete(index: number): boolean {
    return index < this.steps.indexOf(this.step());
  }

  formatTime(ms: number): string {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  async handleRemove(itemId: Id<'ledgerItems'>): Promise<void> {
    await this.ledgerService.removeFromLedger(itemId);
  }

  async handleSelectPaymentMethod(method: 'zelle' | 'cash'): Promise<void> {
    if (!this.auth.isAuthenticated()) return;

    this.paymentMethod.set(method);
    this.error.set('');
    this.isReserving.set(true);

    try {
      const itemIds = this.checkoutItems().map(i => i.id);
      const result = await this.reserveItemsMutation.mutate({
        itemIds,
        paymentMethod: method,
      });

      this.reservation.set(result as ReservationData);
      this.step.set('payment');
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to reserve spots');
    } finally {
      this.isReserving.set(false);
    }
  }

  cancelPayment(): void {
    this.step.set('method');
    this.reservation.set(null);
  }
}
