import { Component, output, signal, computed, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { injectQuery, injectMutation, injectAuth, skipToken } from 'convex-angular';
import { api } from '../../../../../../convex/_generated/api';

interface FormData {
  firstName: string;
  lastName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
}

@Component({
  selector: 'app-profile-edit',
  standalone: true,
  imports: [FormsModule],
  template: `
    @if (!profile()) {
      <div>Loading...</div>
    } @else {
      <div class="bg-white rounded-xl shadow-md p-6">
        <h2 class="text-2xl font-bold text-gray-900 mb-6">Edit Profile</h2>

        @if (error()) {
          <div class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
            {{ error() }}
          </div>
        }

        <form (ngSubmit)="handleSubmit()" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="firstName" class="block text-sm font-medium text-gray-700 mb-1">
                First Name
              </label>
              <input
                id="firstName"
                name="firstName"
                type="text"
                [(ngModel)]="formData.firstName"
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-berry-500 focus:border-berry-500 outline-none"
              />
            </div>
            <div>
              <label for="lastName" class="block text-sm font-medium text-gray-700 mb-1">
                Last Name
              </label>
              <input
                id="lastName"
                name="lastName"
                type="text"
                [(ngModel)]="formData.lastName"
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-berry-500 focus:border-berry-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label for="phone" class="block text-sm font-medium text-gray-700 mb-1">
              Phone
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              [(ngModel)]="formData.phone"
              placeholder="(555) 123-4567"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-berry-500 focus:border-berry-500 outline-none"
            />
          </div>

          <div class="border-t pt-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Address</h3>
            <div class="space-y-4">
              <div>
                <label for="street" class="block text-sm font-medium text-gray-700 mb-1">
                  Street Address
                </label>
                <input
                  id="street"
                  name="street"
                  type="text"
                  [(ngModel)]="formData.street"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-berry-500 focus:border-berry-500 outline-none"
                />
              </div>
              <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div class="col-span-2">
                  <label for="city" class="block text-sm font-medium text-gray-700 mb-1">
                    City
                  </label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    [(ngModel)]="formData.city"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-berry-500 focus:border-berry-500 outline-none"
                  />
                </div>
                <div>
                  <label for="state" class="block text-sm font-medium text-gray-700 mb-1">
                    State
                  </label>
                  <input
                    id="state"
                    name="state"
                    type="text"
                    [(ngModel)]="formData.state"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-berry-500 focus:border-berry-500 outline-none"
                  />
                </div>
                <div>
                  <label for="zip" class="block text-sm font-medium text-gray-700 mb-1">
                    ZIP
                  </label>
                  <input
                    id="zip"
                    name="zip"
                    type="text"
                    [(ngModel)]="formData.zip"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-berry-500 focus:border-berry-500 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="flex justify-end space-x-4 pt-4">
            <button
              type="button"
              (click)="cancel.emit()"
              class="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              [disabled]="isLoading()"
              class="bg-berry-600 hover:bg-berry-700 text-white px-6 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              {{ isLoading() ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </form>
      </div>
    }
  `,
})
export class ProfileEditComponent {
  cancel = output();
  save = output();

  private auth = injectAuth();
  private profileQuery = injectQuery(
    api.users.getProfile,
    () => this.auth.isAuthenticated() ? {} : skipToken
  );
  private updateProfileMutation = injectMutation(api.users.updateProfile);

  profile = computed(() => this.profileQuery.data() ?? null);
  error = signal('');
  isLoading = signal(false);

  formData: FormData = {
    firstName: '',
    lastName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zip: '',
  };

  constructor() {
    // Initialize form data when profile loads
    effect(() => {
      const p = this.profile();
      if (p) {
        this.formData = {
          firstName: p.firstName || '',
          lastName: p.lastName || '',
          phone: p.phone || '',
          street: p.address?.street || '',
          city: p.address?.city || '',
          state: p.address?.state || '',
          zip: p.address?.zip || '',
        };
      }
    });
  }

  async handleSubmit(): Promise<void> {
    if (!this.auth.isAuthenticated()) return;

    this.error.set('');
    this.isLoading.set(true);

    try {
      await this.updateProfileMutation.mutate({
        firstName: this.formData.firstName,
        lastName: this.formData.lastName,
        phone: this.formData.phone || undefined,
        address: this.formData.street
          ? {
              street: this.formData.street,
              city: this.formData.city,
              state: this.formData.state,
              zip: this.formData.zip,
            }
          : undefined,
      });
      this.save.emit();
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      this.isLoading.set(false);
    }
  }
}
