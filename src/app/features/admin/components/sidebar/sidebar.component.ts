import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="w-64 bg-gray-900 text-white min-h-screen relative">
      <div class="p-4 border-b border-gray-700">
        <a routerLink="/" class="flex items-center space-x-2">
          <span class="text-2xl">🍓</span>
          <span class="text-lg font-bold">Admin Panel</span>
        </a>
      </div>

      <nav class="p-4">
        <ul class="space-y-2">
          @for (item of navItems; track item.path) {
            <li>
              <a
                [routerLink]="item.path"
                routerLinkActive="bg-berry-600 text-white"
                [routerLinkActiveOptions]="{ exact: item.path === '/admin' }"
                class="flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-gray-300 hover:bg-gray-800 hover:text-white"
              >
                <span>{{ item.icon }}</span>
                <span>{{ item.label }}</span>
              </a>
            </li>
          }
        </ul>
      </nav>

      <div class="absolute bottom-0 w-64 p-4 border-t border-gray-700">
        <a
          routerLink="/"
          class="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
        >
          <span>←</span>
          <span>Back to Site</span>
        </a>
      </div>
    </aside>
  `,
})
export class SidebarComponent {
  navItems: NavItem[] = [
    { path: '/admin', label: 'Dashboard', icon: '📊' },
    { path: '/admin/users', label: 'Users', icon: '👥' },
    { path: '/admin/sessions', label: 'Sessions', icon: '📅' },
    { path: '/admin/receipts', label: 'Receipts', icon: '🧾' },
    { path: '/admin/coupons', label: 'Coupons', icon: '🎟️' },
    { path: '/admin/orders', label: 'Orders', icon: '📋' },
  ];
}
