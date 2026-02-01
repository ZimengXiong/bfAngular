import { Component, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { injectQuery, injectMutation, injectAuth, skipToken } from 'convex-angular';
import { api } from '../../../../../../convex/_generated/api';
import type { Id } from '../../../../../../convex/_generated/dataModel';

interface ChildFormData {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  allergies: string;
  medicalNotes: string;
}

@Component({
  selector: 'app-children-manager',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="bg-white rounded-xl shadow-md p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-xl font-bold text-gray-900">Children</h2>
        @if (!isAdding()) {
          <button
            (click)="isAdding.set(true)"
            class="bg-berry-600 hover:bg-berry-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Add Child
          </button>
        }
      </div>

      @if (error()) {
        <div class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4">
          {{ error() }}
        </div>
      }

      @if (isAdding()) {
        <form (ngSubmit)="handleSubmit()" class="bg-gray-50 rounded-lg p-4 mb-6">
          <h3 class="font-medium text-gray-900 mb-4">
            {{ editingId() ? 'Edit Child' : 'Add New Child' }}
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">First Name</label>
              <input
                name="firstName"
                type="text"
                [(ngModel)]="formData.firstName"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-berry-500 focus:border-berry-500 outline-none"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
              <input
                name="lastName"
                type="text"
                [(ngModel)]="formData.lastName"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-berry-500 focus:border-berry-500 outline-none"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
              <input
                name="dateOfBirth"
                type="date"
                [(ngModel)]="formData.dateOfBirth"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-berry-500 focus:border-berry-500 outline-none"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Allergies</label>
              <input
                name="allergies"
                type="text"
                [(ngModel)]="formData.allergies"
                placeholder="e.g., Peanuts, Bee stings"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-berry-500 focus:border-berry-500 outline-none"
              />
            </div>
            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Medical Notes</label>
              <textarea
                name="medicalNotes"
                [(ngModel)]="formData.medicalNotes"
                rows="2"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-berry-500 focus:border-berry-500 outline-none"
              ></textarea>
            </div>
          </div>
          <div class="flex justify-end space-x-3">
            <button
              type="button"
              (click)="resetForm()"
              class="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="bg-berry-600 hover:bg-berry-700 text-white px-4 py-2 rounded-lg"
            >
              {{ editingId() ? 'Save Changes' : 'Add Child' }}
            </button>
          </div>
        </form>
      }

      @if (children() && children()!.length > 0) {
        <div class="space-y-4">
          @for (child of children(); track child.id) {
            <div class="border border-gray-200 rounded-lg p-4">
              <div class="flex justify-between items-start">
                <div>
                  <h4 class="font-medium text-gray-900">
                    {{ child.firstName }} {{ child.lastName }}
                  </h4>
                  @if (child.dateOfBirth) {
                    <p class="text-sm text-gray-600">
                      Born: {{ formatDate(child.dateOfBirth) }}
                    </p>
                  }
                  @if (child.allergies) {
                    <p class="text-sm text-red-600 mt-1">
                      Allergies: {{ child.allergies }}
                    </p>
                  }
                </div>
                <div class="flex space-x-2">
                  <button
                    (click)="handleEdit(child)"
                    class="text-gray-500 hover:text-berry-600"
                  >
                    Edit
                  </button>
                  <button
                    (click)="handleRemove(child.id)"
                    class="text-gray-500 hover:text-red-600"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
      } @else {
        <p class="text-gray-500 text-center py-8">
          No children added yet. Add your children to enroll them in camp sessions.
        </p>
      }
    </div>
  `,
})
export class ChildrenManagerComponent {
  private auth = injectAuth();
  private childrenQuery = injectQuery(
    api.children.getChildren,
    () => this.auth.isAuthenticated() ? {} : skipToken
  );
  private addChildMutation = injectMutation(api.children.addChild);
  private updateChildMutation = injectMutation(api.children.updateChild);
  private removeChildMutation = injectMutation(api.children.removeChild);

  children = computed(() => this.childrenQuery.data() ?? null);
  isAdding = signal(false);
  editingId = signal<Id<'children'> | null>(null);
  error = signal('');

  formData: ChildFormData = {
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    allergies: '',
    medicalNotes: '',
  };

  resetForm(): void {
    this.formData = {
      firstName: '',
      lastName: '',
      dateOfBirth: '',
      allergies: '',
      medicalNotes: '',
    };
    this.isAdding.set(false);
    this.editingId.set(null);
    this.error.set('');
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString();
  }

  handleEdit(child: any): void {
    this.formData = {
      firstName: child.firstName,
      lastName: child.lastName,
      dateOfBirth: child.dateOfBirth || '',
      allergies: child.allergies || '',
      medicalNotes: child.medicalNotes || '',
    };
    this.editingId.set(child.id);
    this.isAdding.set(true);
  }

  async handleSubmit(): Promise<void> {
    if (!this.auth.isAuthenticated()) return;

    this.error.set('');

    try {
      const id = this.editingId();
      if (id) {
        await this.updateChildMutation.mutate({
          childId: id,
          firstName: this.formData.firstName,
          lastName: this.formData.lastName,
          dateOfBirth: this.formData.dateOfBirth || undefined,
          allergies: this.formData.allergies || undefined,
          medicalNotes: this.formData.medicalNotes || undefined,
        });
      } else {
        await this.addChildMutation.mutate({
          firstName: this.formData.firstName,
          lastName: this.formData.lastName,
          dateOfBirth: this.formData.dateOfBirth || undefined,
          allergies: this.formData.allergies || undefined,
          medicalNotes: this.formData.medicalNotes || undefined,
        });
      }
      this.resetForm();
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to save child');
    }
  }

  async handleRemove(childId: Id<'children'>): Promise<void> {
    if (!this.auth.isAuthenticated()) return;
    if (!confirm('Are you sure you want to remove this child?')) return;

    try {
      await this.removeChildMutation.mutate({ childId });
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to remove child');
    }
  }
}
