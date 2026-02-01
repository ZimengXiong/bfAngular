import { Injectable, inject, computed, signal } from '@angular/core';
import type { Id } from '../../../../convex/_generated/dataModel';
import { LedgerService } from './ledger.service';

interface OptimisticItem {
  sessionId: Id<'sessions'>;
  childId?: Id<'children'>;
  status: 'adding' | 'removing';
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private ledgerService = inject(LedgerService);
  private optimisticItems = signal<OptimisticItem[]>([]);

  readonly draftCount = computed(() =>
    this.ledgerService.draftCount() + this.optimisticItems().filter(i => i.status === 'adding').length
  );

  async addSession(sessionId: Id<'sessions'>, childId?: Id<'children'>): Promise<void> {
    // Add optimistic item
    this.optimisticItems.update(prev => [...prev, { sessionId, childId, status: 'adding' }]);

    try {
      await this.ledgerService.addToLedger(sessionId, childId);
    } finally {
      // Remove optimistic item
      this.optimisticItems.update(prev =>
        prev.filter(item => !(item.sessionId === sessionId && item.childId === childId))
      );
    }
  }

  async removeItem(itemId: Id<'ledgerItems'>): Promise<void> {
    try {
      await this.ledgerService.removeFromLedger(itemId);
    } catch (error) {
      console.error('Failed to remove item:', error);
      throw error;
    }
  }

  isAdding(sessionId: Id<'sessions'>, childId?: Id<'children'>): boolean {
    return this.optimisticItems().some(
      item => item.sessionId === sessionId && item.childId === childId && item.status === 'adding'
    );
  }

  isInCart(sessionId: Id<'sessions'>, childId?: Id<'children'>): boolean {
    const inItems = this.ledgerService.items().some(
      item =>
        item.session?.id === sessionId &&
        item.child?.id === childId &&
        item.status === 'draft'
    );
    return inItems || this.isAdding(sessionId, childId);
  }
}
