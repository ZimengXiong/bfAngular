import { Routes } from '@angular/router';
import { convexAuthGuard } from 'convex-angular';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  // Public routes
  {
    path: '',
    loadComponent: () => import('./home/home.component').then(m => m.HomeComponent),
  },
  {
    path: 'sessions',
    loadComponent: () => import('./features/sessions/pages/sessions-page/sessions-page.component').then(m => m.SessionsPageComponent),
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/pages/login/login.component').then(m => m.LoginComponent),
  },

  // Protected user routes
  {
    path: 'profile',
    loadComponent: () => import('./features/profile/pages/profile-page/profile-page.component').then(m => m.ProfilePageComponent),
    canActivate: [convexAuthGuard],
  },
  {
    path: 'my-ledger',
    loadComponent: () => import('./features/ledger/pages/my-ledger/my-ledger.component').then(m => m.MyLedgerComponent),
    canActivate: [convexAuthGuard],
  },
  {
    path: 'checkout',
    loadComponent: () => import('./features/checkout/pages/checkout-page/checkout-page.component').then(m => m.CheckoutPageComponent),
    canActivate: [convexAuthGuard],
  },

  // Admin routes
  {
    path: 'admin',
    canActivate: [adminGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./features/admin/pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
      },
      {
        path: 'users',
        loadComponent: () => import('./features/admin/pages/users/users.component').then(m => m.UsersComponent),
      },
      {
        path: 'users/:userId',
        loadComponent: () => import('./features/admin/pages/users/users.component').then(m => m.UsersComponent),
      },
      {
        path: 'sessions',
        loadComponent: () => import('./features/admin/pages/sessions/sessions.component').then(m => m.SessionsComponent),
      },
      {
        path: 'sessions/:sessionId',
        loadComponent: () => import('./features/admin/pages/sessions/sessions.component').then(m => m.SessionsComponent),
      },
      {
        path: 'receipts',
        loadComponent: () => import('./features/admin/pages/receipts/receipts.component').then(m => m.ReceiptsComponent),
      },
      {
        path: 'receipts/:receiptId',
        loadComponent: () => import('./features/admin/pages/receipts/receipts.component').then(m => m.ReceiptsComponent),
      },
      {
        path: 'coupons',
        loadComponent: () => import('./features/admin/pages/coupons/coupons.component').then(m => m.CouponsComponent),
      },
      {
        path: 'coupons/:couponId',
        loadComponent: () => import('./features/admin/pages/coupons/coupons.component').then(m => m.CouponsComponent),
      },
      {
        path: 'orders',
        loadComponent: () => import('./features/admin/pages/orders/orders.component').then(m => m.OrdersComponent),
      },
    ],
  },

  // Fallback
  {
    path: '**',
    redirectTo: '',
  },
];
