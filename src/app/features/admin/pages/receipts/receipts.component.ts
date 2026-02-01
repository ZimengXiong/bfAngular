import { Component, inject, computed } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { injectQuery, injectAuth, skipToken } from 'convex-angular';
import { api } from '../../../../../../convex/_generated/api';
import { AdminLayoutComponent } from '../../components/admin-layout/admin-layout.component';
import type { Id } from '../../../../../../convex/_generated/dataModel';

@Component({
  selector: 'app-admin-receipts',
  standalone: true,
  imports: [AdminLayoutComponent, RouterLink],
  template: `
    @if (receiptId()) {
      <app-admin-layout title="Receipt Review">
        <div class="bg-white rounded-xl shadow-md p-6">
          <p class="text-gray-600">Receipt ID: {{ receiptId() }}</p>
          <p class="text-gray-500 mt-2">Full receipt review component coming soon...</p>
        </div>
      </app-admin-layout>
    } @else {
      <app-admin-layout title="Receipts">
        <div class="bg-white rounded-xl shadow-md overflow-hidden">
          <table class="w-full">
            <thead class="bg-gray-50 border-b">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Method</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Submitted</th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              @for (receipt of receipts(); track receipt.id) {
                <tr class="hover:bg-gray-50">
                  <td class="px-6 py-4">
                    <div class="font-medium text-gray-900">{{ receipt.user?.firstName }} {{ receipt.user?.lastName }}</div>
                    <div class="text-sm text-gray-500">{{ receipt.user?.email }}</div>
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-900">
                    \${{ receipt.amount.toFixed(2) }}
                  </td>
                  <td class="px-6 py-4">
                    <span class="capitalize text-sm">{{ receipt.paymentMethod }}</span>
                  </td>
                  <td class="px-6 py-4">
                    <span
                      class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      [class]="getStatusClass(receipt.status)"
                    >
                      {{ receipt.status }}
                    </span>
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-500">
                    {{ formatDate(receipt.createdAt) }}
                  </td>
                  <td class="px-6 py-4 text-right">
                    <a [routerLink]="['/admin/receipts', receipt.id]" class="text-berry-600 hover:text-berry-700 font-medium text-sm">
                      Review
                    </a>
                  </td>
                </tr>
              }
            </tbody>
          </table>
          @if (receipts().length === 0) {
            <div class="text-center py-12 text-gray-500">No receipts found</div>
          }
        </div>
      </app-admin-layout>
    }
  `,
})
export class ReceiptsComponent {
  private route = inject(ActivatedRoute);
  private auth = injectAuth();

  private params = toSignal(
    this.route.paramMap.pipe(map(params => params.get('receiptId')))
  );

  receiptId = computed(() => this.params() as Id<'receipts'> | null);

  private receiptsQuery = injectQuery(
    api.receipts.listReceipts,
    () => this.auth.isAuthenticated() ? {} : skipToken
  );

  receipts = computed(() => this.receiptsQuery.data() ?? []);

  formatDate(timestamp: number): string {
    return new Date(timestamp).toLocaleDateString();
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'verified':
        return 'bg-green-100 text-green-800';
      case 'denied':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }
}
