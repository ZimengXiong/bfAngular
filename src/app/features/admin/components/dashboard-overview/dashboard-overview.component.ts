import { Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { injectQuery, injectAuth, skipToken } from 'convex-angular';
import { api } from '../../../../../../convex/_generated/api';

@Component({
  selector: 'app-dashboard-overview',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (!stats()) {
      <div class="space-y-6 animate-pulse">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          @for (i of [1, 2, 3, 4]; track i) {
            <div class="bg-white rounded-xl shadow-md p-6 h-24"></div>
          }
        </div>
      </div>
    } @else {
      <div class="space-y-6">
        <!-- Stat Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          @for (stat of statCards(); track stat.label) {
            @if (stat.link) {
              <a [routerLink]="stat.link">
                <div class="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
                  <div class="flex items-center justify-between">
                    <div>
                      <p class="text-gray-500 text-sm">{{ stat.label }}</p>
                      <p class="text-2xl font-bold text-gray-900 mt-1">{{ stat.value }}</p>
                      <p class="text-gray-400 text-xs mt-1">{{ stat.subValue }}</p>
                    </div>
                    <div
                      class="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                      [class]="stat.color"
                    >
                      {{ stat.icon }}
                    </div>
                  </div>
                </div>
              </a>
            } @else {
              <div class="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
                <div class="flex items-center justify-between">
                  <div>
                    <p class="text-gray-500 text-sm">{{ stat.label }}</p>
                    <p class="text-2xl font-bold text-gray-900 mt-1">{{ stat.value }}</p>
                    <p class="text-gray-400 text-xs mt-1">{{ stat.subValue }}</p>
                  </div>
                  <div
                    class="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                    [class]="stat.color"
                  >
                    {{ stat.icon }}
                  </div>
                </div>
              </div>
            }
          }
        </div>

        <!-- Quick Actions -->
        @if (stats()!.pendingReceipts > 0) {
          <div class="bg-orange-50 border border-orange-200 rounded-xl p-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-3">
                <span class="text-2xl">⚠️</span>
                <div>
                  <p class="font-medium text-orange-800">
                    {{ stats()!.pendingReceipts }} receipt{{ stats()!.pendingReceipts > 1 ? 's' : '' }} pending review
                  </p>
                  <p class="text-orange-600 text-sm">
                    These require your attention to verify payments
                  </p>
                </div>
              </div>
              <a
                routerLink="/admin/receipts"
                class="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Review Now
              </a>
            </div>
          </div>
        }

        <!-- Recent Activity -->
        <div class="bg-white rounded-xl shadow-md p-6">
          <h2 class="text-lg font-bold text-gray-900 mb-4">Recent Activity</h2>
          @if (stats()!.recentActivity.length > 0) {
            <div class="space-y-3">
              @for (activity of stats()!.recentActivity; track activity.id) {
                <div class="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div class="flex items-center space-x-3">
                    <span class="text-lg">{{ getActivityIcon(activity.action) }}</span>
                    <div>
                      <p class="text-gray-900">
                        <span class="font-medium">{{ activity.userName }}</span>
                        {{ activity.action }} a {{ activity.targetType }}
                      </p>
                    </div>
                  </div>
                  <span class="text-gray-400 text-sm">
                    {{ formatDate(activity.createdAt) }}
                  </span>
                </div>
              }
            </div>
          } @else {
            <p class="text-gray-500 text-center py-4">No recent activity</p>
          }
        </div>
      </div>
    }
  `,
})
export class DashboardOverviewComponent {
  private auth = injectAuth();
  private statsQuery = injectQuery(
    api.admin.getDashboardStats,
    () => this.auth.isAuthenticated() ? {} : skipToken
  );

  stats = computed(() => this.statsQuery.data() ?? null);

  statCards = computed(() => {
    const s = this.stats();
    if (!s) return [];

    return [
      {
        label: 'Total Users',
        value: s.totalUsers,
        subValue: `${s.activeUsers} active`,
        icon: '👥',
        color: 'bg-blue-500',
        link: null,
      },
      {
        label: 'Active Sessions',
        value: s.activeSessions,
        subValue: `${s.totalEnrollments} enrolled`,
        icon: '📅',
        color: 'bg-green-500',
        link: null,
      },
      {
        label: 'Pending Receipts',
        value: s.pendingReceipts,
        subValue: 'awaiting review',
        icon: '🧾',
        color: s.pendingReceipts > 0 ? 'bg-orange-500' : 'bg-gray-400',
        link: '/admin/receipts',
      },
      {
        label: 'Total Revenue',
        value: this.formatCurrency(s.totalRevenue),
        subValue: 'verified payments',
        icon: '💰',
        color: 'bg-berry-500',
        link: null,
      },
    ];
  });

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  }

  formatDate(timestamp: number): string {
    return new Date(timestamp).toLocaleDateString();
  }

  getActivityIcon(action: string): string {
    switch (action) {
      case 'registered':
        return '👋';
      case 'verified':
        return '✅';
      case 'denied':
        return '❌';
      case 'created':
        return '➕';
      default:
        return '📝';
    }
  }
}
