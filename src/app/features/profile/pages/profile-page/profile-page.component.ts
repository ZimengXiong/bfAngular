import { Component, signal } from '@angular/core';
import { HeaderComponent } from '../../../layout/header/header.component';
import { FooterComponent } from '../../../layout/footer/footer.component';
import { FloatingActionButtonComponent } from '../../../layout/floating-action-button/floating-action-button.component';
import { ProfileViewComponent } from '../../components/profile-view/profile-view.component';
import { ProfileEditComponent } from '../../components/profile-edit/profile-edit.component';
import { ChildrenManagerComponent } from '../../components/children-manager/children-manager.component';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [
    HeaderComponent,
    FooterComponent,
    FloatingActionButtonComponent,
    ProfileViewComponent,
    ProfileEditComponent,
    ChildrenManagerComponent,
  ],
  template: `
    <div class="min-h-screen flex flex-col">
      <app-header />
      <main class="flex-1 py-8">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h1 class="text-3xl font-bold text-gray-900">My Profile</h1>

          @if (isEditing()) {
            <app-profile-edit
              (cancel)="isEditing.set(false)"
              (save)="isEditing.set(false)"
            />
          } @else {
            <app-profile-view (edit)="isEditing.set(true)" />
          }

          <app-children-manager />
        </div>
      </main>
      <app-footer />
      <app-floating-action-button />
    </div>
  `,
})
export class ProfilePageComponent {
  isEditing = signal(false);
}
