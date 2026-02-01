import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LedgerService } from '../../../core/services/ledger.service';

@Component({
  selector: 'app-floating-action-button',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (authService.isAuthenticated() && ledgerService.draftCount() > 0) {
      <a
        routerLink="/checkout"
        class="fixed bottom-6 right-6 bg-berry-600 hover:bg-berry-700 text-white rounded-full shadow-lg transition-all duration-200 hover:scale-105 z-50 flex items-center space-x-2 px-6 py-4"
      >
        <span class="text-lg">🛒</span>
        <span class="font-semibold">Checkout</span>
        <span class="bg-white text-berry-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
          {{ ledgerService.draftCount() }}
        </span>
      </a>
    }
  `,
})
export class FloatingActionButtonComponent {
  authService = inject(AuthService);
  ledgerService = inject(LedgerService);
}
