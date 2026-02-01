import { Component, inject, computed } from '@angular/core';
import { injectQuery, injectAuth, skipToken } from 'convex-angular';
import { api } from '../../../../../../convex/_generated/api';
import { AdminLayoutComponent } from '../../components/admin-layout/admin-layout.component';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [AdminLayoutComponent],
  template: `
    <app-admin-layout title="Verified Orders">
      <div class="bg-white rounded-xl shadow-md overflow-hidden">
        <table class="w-full">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Session</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Child</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Verified</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            @for (order of orders(); track order.id) {
              <tr class="hover:bg-gray-50">
                <td class="px-6 py-4">
                  <div class="font-medium text-gray-900">{{ order.user?.firstName }} {{ order.user?.lastName }}</div>
                  <div class="text-sm text-gray-500">{{ order.user?.email }}</div>
                </td>
                <td class="px-6 py-4 text-sm text-gray-900">
                  {{ order.session?.name || order.description || '-' }}
                </td>
                <td class="px-6 py-4 text-sm text-gray-500">
                  @if (order.child) {
                    {{ order.child.firstName }} {{ order.child.lastName }}
                  } @else {
                    -
                  }
                </td>
                <td class="px-6 py-4 text-sm text-gray-900">
                  \${{ order.amount.toFixed(2) }}
                </td>
                <td class="px-6 py-4 text-sm text-gray-500">
                  {{ order.verifiedAt ? formatDate(order.verifiedAt) : '-' }}
                </td>
              </tr>
            }
          </tbody>
        </table>
        @if (orders().length === 0) {
          <div class="text-center py-12 text-gray-500">No verified orders found</div>
        }
      </div>
    </app-admin-layout>
  `,
})
export class OrdersComponent {
  private auth = injectAuth();

  private ordersQuery = injectQuery(
    api.admin.getVerifiedOrders,
    () => this.auth.isAuthenticated() ? {} : skipToken
  );

  orders = computed(() => this.ordersQuery.data() ?? []);

  formatDate(timestamp: number): string {
    return new Date(timestamp).toLocaleDateString();
  }
}
