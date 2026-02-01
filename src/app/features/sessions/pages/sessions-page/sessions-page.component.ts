import { Component } from '@angular/core';
import { HeaderComponent } from '../../../layout/header/header.component';
import { FooterComponent } from '../../../layout/footer/footer.component';
import { FloatingActionButtonComponent } from '../../../layout/floating-action-button/floating-action-button.component';
import { SessionGridComponent } from '../../components/session-grid/session-grid.component';

@Component({
  selector: 'app-sessions-page',
  standalone: true,
  imports: [HeaderComponent, FooterComponent, FloatingActionButtonComponent, SessionGridComponent],
  template: `
    <app-header />
    <main class="min-h-screen bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div class="text-center mb-12">
          <h1 class="text-4xl font-bold text-gray-900 mb-4">Camp Sessions</h1>
          <p class="text-lg text-gray-600 max-w-2xl mx-auto">
            Explore our exciting camp sessions and find the perfect adventure for your child.
          </p>
        </div>

        <app-session-grid />
      </div>
    </main>
    <app-footer />
    <app-floating-action-button />
  `,
})
export class SessionsPageComponent {}
