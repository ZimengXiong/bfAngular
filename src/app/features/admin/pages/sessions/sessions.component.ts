import { Component, inject, computed } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { injectQuery, injectAuth, skipToken } from 'convex-angular';
import { api } from '../../../../../../convex/_generated/api';
import { AdminLayoutComponent } from '../../components/admin-layout/admin-layout.component';
import type { Id } from '../../../../../../convex/_generated/dataModel';

@Component({
  selector: 'app-admin-sessions',
  standalone: true,
  imports: [AdminLayoutComponent, RouterLink],
  template: `
    @if (sessionId()) {
      <app-admin-layout title="Session Details">
        <div class="bg-white rounded-xl shadow-md p-6">
          <p class="text-gray-600">Session ID: {{ sessionId() }}</p>
          <p class="text-gray-500 mt-2">Full session detail component coming soon...</p>
        </div>
      </app-admin-layout>
    } @else {
      <app-admin-layout title="Sessions">
        <div class="bg-white rounded-xl shadow-md overflow-hidden">
          <table class="w-full">
            <thead class="bg-gray-50 border-b">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dates</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Capacity</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              @for (session of sessions(); track session.id) {
                <tr class="hover:bg-gray-50">
                  <td class="px-6 py-4">
                    <div class="font-medium text-gray-900">{{ session.name }}</div>
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-500">
                    {{ formatDate(session.startDate) }} - {{ formatDate(session.endDate) }}
                  </td>
                  <td class="px-6 py-4">
                    <span class="text-sm">{{ session.enrolledCount }}/{{ session.capacity }}</span>
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-900">
                    \${{ session.basePrice }}
                  </td>
                  <td class="px-6 py-4 text-right">
                    <a [routerLink]="['/admin/sessions', session.id]" class="text-berry-600 hover:text-berry-700 font-medium text-sm">
                      View
                    </a>
                  </td>
                </tr>
              }
            </tbody>
          </table>
          @if (sessions().length === 0) {
            <div class="text-center py-12 text-gray-500">No sessions found</div>
          }
        </div>
      </app-admin-layout>
    }
  `,
})
export class SessionsComponent {
  private route = inject(ActivatedRoute);
  private auth = injectAuth();

  private params = toSignal(
    this.route.paramMap.pipe(map(params => params.get('sessionId')))
  );

  sessionId = computed(() => this.params() as Id<'sessions'> | null);

  private sessionsQuery = injectQuery(
    api.sessions.listSessions,
    () => this.auth.isAuthenticated() ? { activeOnly: false } : skipToken
  );

  sessions = computed(() => this.sessionsQuery.data() ?? []);

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  }
}
