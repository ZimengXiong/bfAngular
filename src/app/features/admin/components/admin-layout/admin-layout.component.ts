import { Component, input } from '@angular/core';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [SidebarComponent],
  template: `
    <div class="flex min-h-screen">
      <app-admin-sidebar />
      <main class="flex-1 p-8 bg-gray-50">
        <h1 class="text-2xl font-bold text-gray-900 mb-6">{{ title() }}</h1>
        <ng-content />
      </main>
    </div>
  `,
})
export class AdminLayoutComponent {
  title = input.required<string>();
}
