import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="bg-white shadow-sm sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <a routerLink="/" class="flex items-center space-x-2">
            <span class="text-2xl">🍓</span>
            <span class="text-xl font-bold text-berry-600">Berry Fun Camp</span>
          </a>

          <nav class="hidden md:flex items-center space-x-6">
            <a
              routerLink="/sessions"
              class="text-gray-600 hover:text-berry-600 transition-colors"
            >
              Sessions
            </a>
            @if (authService.isAuthenticated()) {
              <a
                routerLink="/my-ledger"
                class="text-gray-600 hover:text-berry-600 transition-colors"
              >
                My Ledger
              </a>
              <a
                routerLink="/profile"
                class="text-gray-600 hover:text-berry-600 transition-colors"
              >
                Profile
              </a>
            }
            @if (authService.isAdmin()) {
              <a
                routerLink="/admin"
                class="text-gray-600 hover:text-berry-600 transition-colors font-medium"
              >
                Admin
              </a>
            }
          </nav>

          <div class="flex items-center space-x-4">
            @if (authService.isAuthenticated()) {
              <span class="hidden sm:inline text-sm text-gray-600">
                Hi, {{ authService.user()?.firstName }}
              </span>
              <button
                (click)="handleLogout()"
                class="text-gray-600 hover:text-berry-600 transition-colors"
              >
                Logout
              </button>
            } @else {
              <a
                routerLink="/login"
                class="bg-berry-600 hover:bg-berry-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Sign In
              </a>
            }
          </div>
        </div>
      </div>
    </header>
  `,
})
export class HeaderComponent {
  authService = inject(AuthService);
  private router = inject(Router);

  async handleLogout() {
    await this.authService.signOut();
    this.router.navigate(['/']);
  }
}
