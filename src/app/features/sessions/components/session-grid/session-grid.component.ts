import { Component, computed } from '@angular/core';
import { injectQuery } from 'convex-angular';
import { api } from '../../../../../../convex/_generated/api';
import { SessionCardComponent, Session } from '../session-card/session-card.component';

@Component({
  selector: 'app-session-grid',
  standalone: true,
  imports: [SessionCardComponent],
  template: `
    @if (isLoading()) {
      <!-- Loading skeleton -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        @for (i of skeletonItems; track i) {
          <div class="bg-white rounded-xl shadow-md overflow-hidden animate-pulse">
            <div class="h-48 bg-gray-200"></div>
            <div class="p-5">
              <div class="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div class="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div class="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>
          </div>
        }
      </div>
    } @else if (sessions().length === 0) {
      <!-- Empty state -->
      <div class="text-center py-16">
        <span class="text-6xl">📅</span>
        <h3 class="text-xl font-semibold text-gray-900 mt-4">No Sessions Available</h3>
        <p class="text-gray-600 mt-2">Check back soon for upcoming camp sessions!</p>
      </div>
    } @else {
      <!-- Sessions grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        @for (session of sessions(); track session.id) {
          <app-session-card [session]="session" />
        }
      </div>
    }
  `,
})
export class SessionGridComponent {
  private sessionsQuery = injectQuery(api.sessions.listSessions, () => ({ activeOnly: true }));

  sessions = computed(() => (this.sessionsQuery.data() ?? []) as Session[]);
  isLoading = computed(() => this.sessionsQuery.data() === undefined);

  skeletonItems = [1, 2, 3, 4, 5, 6];
}
