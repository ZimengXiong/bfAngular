import { Injectable, inject, computed } from '@angular/core';
import { injectQuery, injectMutation, injectAuth, skipToken } from 'convex-angular';
import { api } from '../../../../convex/_generated/api';
import type { Id } from '../../../../convex/_generated/dataModel';

@Injectable({ providedIn: 'root' })
export class LedgerService {
  private auth = injectAuth();

  private ledgerItemsQuery = injectQuery(
    api.ledgerItems.getLedgerItems,
    () => this.auth.isAuthenticated() ? {} : skipToken
  );

  private balanceQuery = injectQuery(
    api.deltaEngine.calculateBalance,
    () => this.auth.isAuthenticated() ? {} : skipToken
  );

  private draftCountQuery = injectQuery(
    api.ledgerItems.getDraftCount,
    () => this.auth.isAuthenticated() ? {} : skipToken
  );

  private addToLedgerMutation = injectMutation(api.ledgerItems.addToLedger);
  private removeFromLedgerMutation = injectMutation(api.ledgerItems.removeFromLedger);

  readonly items = computed(() => this.ledgerItemsQuery.data() ?? []);
  readonly balance = computed(() => this.balanceQuery.data() ?? null);
  readonly draftCount = computed(() => this.draftCountQuery.data() ?? 0);
  readonly isLoading = computed(() =>
    this.ledgerItemsQuery.data() === undefined || this.balanceQuery.data() === undefined
  );

  async addToLedger(sessionId: Id<'sessions'>, childId?: Id<'children'>): Promise<Id<'ledgerItems'>> {
    if (!this.auth.isAuthenticated()) {
      throw new Error('Not authenticated');
    }
    const result = await this.addToLedgerMutation.mutate({ sessionId, childId });
    return result.itemId;
  }

  async removeFromLedger(itemId: Id<'ledgerItems'>): Promise<void> {
    if (!this.auth.isAuthenticated()) {
      throw new Error('Not authenticated');
    }
    await this.removeFromLedgerMutation.mutate({ itemId });
  }
}
