import { Component, inject, computed } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { AdminLayoutComponent } from '../../components/admin-layout/admin-layout.component';
import { UserListComponent } from '../../components/user-list/user-list.component';
import type { Id } from '../../../../../../convex/_generated/dataModel';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [AdminLayoutComponent, UserListComponent],
  template: `
    @if (userId()) {
      <app-admin-layout title="User Details">
        <!-- User detail view would go here -->
        <div class="bg-white rounded-xl shadow-md p-6">
          <p class="text-gray-600">User ID: {{ userId() }}</p>
          <p class="text-gray-500 mt-2">Full user detail component coming soon...</p>
        </div>
      </app-admin-layout>
    } @else {
      <app-admin-layout title="Users">
        <app-user-list />
      </app-admin-layout>
    }
  `,
})
export class UsersComponent {
  private route = inject(ActivatedRoute);

  private params = toSignal(
    this.route.paramMap.pipe(map(params => params.get('userId')))
  );

  userId = computed(() => this.params() as Id<'users'> | null);
}
