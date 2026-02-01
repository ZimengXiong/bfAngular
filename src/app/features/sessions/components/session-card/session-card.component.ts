import { Component, inject, input, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { injectQuery, skipToken } from 'convex-angular';
import { api } from '../../../../../../convex/_generated/api';
import type { Id } from '../../../../../../convex/_generated/dataModel';
import { AuthService } from '../../../../core/services/auth.service';
import { CartService } from '../../../../core/services/cart.service';

export interface Session {
  id: Id<'sessions'>;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  basePrice: number;
  capacity: number;
  enrolledCount: number;
  spotsRemaining: number;
  ageMin?: number;
  ageMax?: number;
  location?: string;
  imageStorageId?: Id<'_storage'>;
  earlyBirdDeadline?: number;
}

@Component({
  selector: 'app-session-card',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div class="h-48 bg-gradient-to-br from-berry-400 to-berry-600 relative">
        @if (imageUrl()) {
          <img
            [src]="imageUrl()"
            [alt]="session().name"
            class="w-full h-full object-cover"
          />
        }
        @if (isEarlyBird()) {
          <div class="absolute top-3 right-3 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full">
            Early Bird 5% Off
          </div>
        }
      </div>

      <div class="p-5">
        <div class="flex justify-between items-start mb-2">
          <h3 class="text-lg font-bold text-gray-900">{{ session().name }}</h3>
          <span class="text-lg font-bold text-berry-600">
            \${{ session().basePrice }}
          </span>
        </div>

        <p class="text-sm text-gray-600 mb-3">
          {{ formatDate(session().startDate) }} - {{ formatDate(session().endDate) }}
        </p>

        @if (session().description) {
          <p class="text-sm text-gray-600 mb-3 line-clamp-2">
            {{ session().description }}
          </p>
        }

        <div class="flex flex-wrap gap-2 mb-4">
          @if (session().ageMin !== undefined && session().ageMax !== undefined) {
            <span class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700">
              Ages {{ session().ageMin }}-{{ session().ageMax }}
            </span>
          }
          @if (session().location) {
            <span class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700">
              {{ session().location }}
            </span>
          }
        </div>

        <div class="flex justify-between items-center">
          <div>
            @if (isFull()) {
              <span class="text-red-600 font-medium">Full</span>
            } @else if (isLowAvailability()) {
              <span class="text-orange-600 font-medium">
                Only {{ session().spotsRemaining }} spots left!
              </span>
            } @else {
              <span class="text-gray-500 text-sm">
                {{ session().spotsRemaining }} spots available
              </span>
            }
          </div>

          @if (authService.isAuthenticated()) {
            @if (inCart()) {
              <span class="text-green-600 font-medium">In Cart</span>
            } @else {
              <button
                (click)="handleAddToCart()"
                [disabled]="isFull() || adding()"
                class="bg-berry-600 hover:bg-berry-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                @if (adding()) {
                  Adding...
                } @else if (isFull()) {
                  Full
                } @else {
                  Add to Cart
                }
              </button>
            }
          } @else {
            <a
              routerLink="/login"
              class="text-berry-600 hover:text-berry-700 font-medium"
            >
              Login to Enroll
            </a>
          }
        </div>
      </div>
    </div>
  `,
})
export class SessionCardComponent {
  session = input.required<Session>();
  authService = inject(AuthService);
  private cartService = inject(CartService);

  private imageQuery = injectQuery(
    api.files.getFileUrl,
    () => {
      const storageId = this.session().imageStorageId;
      return storageId ? { storageId } : skipToken;
    }
  );

  imageUrl = computed(() => this.imageQuery.data() ?? null);
  isEarlyBird = computed(() => {
    const deadline = this.session().earlyBirdDeadline;
    return deadline ? Date.now() < deadline : false;
  });
  isFull = computed(() => this.session().spotsRemaining <= 0);
  isLowAvailability = computed(() => {
    const spots = this.session().spotsRemaining;
    return spots > 0 && spots <= 5;
  });
  inCart = computed(() => this.cartService.isInCart(this.session().id));
  adding = computed(() => this.cartService.isAdding(this.session().id));

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  }

  async handleAddToCart(): Promise<void> {
    if (!this.authService.isAuthenticated() || this.inCart() || this.adding() || this.isFull()) {
      return;
    }
    try {
      await this.cartService.addSession(this.session().id);
    } catch (error) {
      console.error('Failed to add to cart:', error);
    }
  }
}
