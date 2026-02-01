import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { HeaderComponent } from '../features/layout/header/header.component';
import { FooterComponent } from '../features/layout/footer/footer.component';
import { FloatingActionButtonComponent } from '../features/layout/floating-action-button/floating-action-button.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, HeaderComponent, FooterComponent, FloatingActionButtonComponent],
  template: `
    <app-header />
    <main>
      <!-- Hero Section -->
      <section class="bg-gradient-to-br from-berry-500 to-berry-700 text-white min-h-screen flex items-center">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 class="text-5xl font-bold mb-6">
            Welcome to Berry Fun Camp! 🍓
          </h1>
          <p class="text-xl text-berry-100 mb-8 max-w-2xl mx-auto">
            Create unforgettable summer memories with our exciting camp sessions.
            Adventure, learning, and fun await your children!
          </p>
          <div class="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              routerLink="/sessions"
              class="bg-white text-berry-600 hover:bg-berry-50 font-semibold px-8 py-4 rounded-lg transition-colors text-lg"
            >
              View Sessions
            </a>
            @if (!authService.isAuthenticated()) {
              <a
                routerLink="/login"
                class="bg-berry-800 hover:bg-berry-900 text-white font-semibold px-8 py-4 rounded-lg transition-colors text-lg"
              >
                Sign In
              </a>
            }
          </div>
        </div>
      </section>
    </main>
    <app-footer />
    <app-floating-action-button />
  `,
})
export class HomeComponent {
  authService = inject(AuthService);
}
