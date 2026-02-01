import { Component, inject, computed } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { injectQuery, injectAuth, skipToken } from 'convex-angular';
import { api } from '../../../../../../convex/_generated/api';
import { AdminLayoutComponent } from '../../components/admin-layout/admin-layout.component';
import type { Id } from '../../../../../../convex/_generated/dataModel';

@Component({
  selector: 'app-admin-coupons',
  standalone: true,
  imports: [AdminLayoutComponent, RouterLink],
  template: `
    @if (couponId()) {
      <app-admin-layout title="Coupon Details">
        <div class="bg-white rounded-xl shadow-md p-6">
          <p class="text-gray-600">Coupon ID: {{ couponId() }}</p>
          <p class="text-gray-500 mt-2">Full coupon edit component coming soon...</p>
        </div>
      </app-admin-layout>
    } @else {
      <app-admin-layout title="Coupons">
        <div class="mb-4">
          <button class="bg-berry-600 hover:bg-berry-700 text-white px-4 py-2 rounded-lg transition-colors">
            Create Coupon
          </button>
        </div>
        <div class="bg-white rounded-xl shadow-md overflow-hidden">
          <table class="w-full">
            <thead class="bg-gray-50 border-b">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Discount</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Uses</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Expires</th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              @for (coupon of coupons(); track coupon.id) {
                <tr class="hover:bg-gray-50">
                  <td class="px-6 py-4">
                    <code class="bg-gray-100 px-2 py-1 rounded text-sm font-mono">{{ coupon.code }}</code>
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-900">
                    @if (coupon.discountType === 'fixed') {
                      \${{ coupon.discountValue }}
                    } @else {
                      {{ coupon.discountValue }}%
                    }
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-500">
                    {{ coupon.currentUses }}/{{ coupon.maxUses || '∞' }}
                  </td>
                  <td class="px-6 py-4">
                    <span
                      class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      [class]="coupon.status === 'available' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'"
                    >
                      {{ coupon.status }}
                    </span>
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-500">
                    {{ coupon.expiresAt ? formatDate(coupon.expiresAt) : 'Never' }}
                  </td>
                  <td class="px-6 py-4 text-right">
                    <a [routerLink]="['/admin/coupons', coupon.id]" class="text-berry-600 hover:text-berry-700 font-medium text-sm">
                      Edit
                    </a>
                  </td>
                </tr>
              }
            </tbody>
          </table>
          @if (coupons().length === 0) {
            <div class="text-center py-12 text-gray-500">No coupons found</div>
          }
        </div>
      </app-admin-layout>
    }
  `,
})
export class CouponsComponent {
  private route = inject(ActivatedRoute);
  private auth = injectAuth();

  private params = toSignal(
    this.route.paramMap.pipe(map(params => params.get('couponId')))
  );

  couponId = computed(() => this.params() as Id<'coupons'> | null);

  private couponsQuery = injectQuery(
    api.coupons.listCoupons,
    () => this.auth.isAuthenticated() ? {} : skipToken
  );

  coupons = computed(() => this.couponsQuery.data() ?? []);

  formatDate(timestamp: number): string {
    return new Date(timestamp).toLocaleDateString();
  }
}
