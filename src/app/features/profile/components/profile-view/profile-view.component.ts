import { Component, output, computed } from '@angular/core';
import { injectQuery, injectAuth, skipToken } from 'convex-angular';
import { api } from '../../../../../../convex/_generated/api';

@Component({
  selector: 'app-profile-view',
  standalone: true,
  template: `
    @if (!profile()) {
      <div class="bg-white rounded-xl shadow-md p-6 animate-pulse">
        <div class="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div class="space-y-3">
          <div class="h-4 bg-gray-200 rounded w-1/2"></div>
          <div class="h-4 bg-gray-200 rounded w-2/3"></div>
        </div>
      </div>
    } @else {
      <div class="bg-white rounded-xl shadow-md p-6">
        <div class="flex justify-between items-start mb-6">
          <div>
            <h2 class="text-2xl font-bold text-gray-900">
              {{ profile()!.firstName }} {{ profile()!.lastName }}
            </h2>
            <p class="text-gray-600">{{ profile()!.email }}</p>
          </div>
          <button
            (click)="edit.emit()"
            class="bg-berry-600 hover:bg-berry-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Edit Profile
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 class="text-sm font-medium text-gray-500 mb-1">Phone</h3>
            <p class="text-gray-900">{{ profile()!.phone || 'Not provided' }}</p>
          </div>

          <div>
            <h3 class="text-sm font-medium text-gray-500 mb-1">Member Since</h3>
            <p class="text-gray-900">
              {{ profile()!.createdAt ? formatDate(profile()!.createdAt!) : 'N/A' }}
            </p>
          </div>

          @if (profile()!.address) {
            <div class="md:col-span-2">
              <h3 class="text-sm font-medium text-gray-500 mb-1">Address</h3>
              <p class="text-gray-900">
                {{ profile()!.address!.street }}, {{ profile()!.address!.city }},
                {{ profile()!.address!.state }} {{ profile()!.address!.zip }}
              </p>
            </div>
          }

          <div>
            <h3 class="text-sm font-medium text-gray-500 mb-1">Referral Code</h3>
            <div class="flex items-center space-x-2">
              <code class="bg-gray-100 px-3 py-1 rounded text-berry-600 font-mono">
                {{ profile()!.referralCode }}
              </code>
              <button
                (click)="copyReferralCode()"
                class="text-gray-500 hover:text-gray-700"
                title="Copy to clipboard"
              >
                📋
              </button>
            </div>
          </div>

          <div>
            <h3 class="text-sm font-medium text-gray-500 mb-1">Status</h3>
            <div class="flex flex-wrap gap-2">
              @if (profile()!.isReturning) {
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Returning Camper
                </span>
              }
              @if (profile()!.siblingGroupId) {
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  Sibling Discount
                </span>
              }
              @if (profile()!.role === 'admin') {
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                  Admin
                </span>
              }
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class ProfileViewComponent {
  edit = output();

  private auth = injectAuth();
  private profileQuery = injectQuery(
    api.users.getProfile,
    () => this.auth.isAuthenticated() ? {} : skipToken
  );

  profile = computed(() => this.profileQuery.data() ?? null);

  formatDate(timestamp: number): string {
    return new Date(timestamp).toLocaleDateString();
  }

  copyReferralCode(): void {
    const code = this.profile()?.referralCode;
    if (code) {
      navigator.clipboard.writeText(code);
    }
  }
}
