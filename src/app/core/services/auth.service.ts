import { Injectable, inject, computed, signal } from '@angular/core';
import { injectQuery, injectAuth, skipToken } from 'convex-angular';
import { api } from '../../../../convex/_generated/api';
import { ConvexAuthService } from './convex-auth.service';

export interface User {
  id: string;
  email?: string;
  firstName: string;
  lastName: string;
  role: 'user' | 'admin';
  isReturning: boolean;
  siblingGroupId?: string;
  referralCode?: string;
  phone?: string;
  address?: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  image?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private convexAuth = inject(ConvexAuthService);
  private auth = injectAuth();

  // Query current user only when authenticated
  private currentUserQuery = injectQuery(
    api.users.currentUser,
    () => this.auth.isAuthenticated() ? {} : skipToken
  );

  // Auth state signals
  readonly isLoading = computed(() => {
    const authLoading = this.auth.isLoading();
    const isAuthenticated = this.auth.isAuthenticated();
    const userData = this.currentUserQuery.data();
    // Loading until both auth state AND user data are resolved
    return authLoading || (isAuthenticated && userData === undefined);
  });

  readonly isAuthenticated = computed(() => this.auth.isAuthenticated());

  readonly user = computed<User | null>(() => {
    const currentUser = this.currentUserQuery.data();
    if (!currentUser) return null;

    return {
      id: currentUser.id,
      email: currentUser.email ?? undefined,
      firstName: currentUser.firstName,
      lastName: currentUser.lastName,
      role: currentUser.role as 'user' | 'admin',
      isReturning: currentUser.isReturning,
      siblingGroupId: currentUser.siblingGroupId,
      referralCode: currentUser.referralCode,
      phone: currentUser.phone,
      address: currentUser.address,
      image: currentUser.image,
    };
  });

  readonly userId = computed(() => this.user()?.id ?? null);
  readonly isAdmin = computed(() => this.user()?.role === 'admin');

  async signIn(provider: 'google'): Promise<void> {
    if (provider === 'google') {
      await this.convexAuth.signInWithGoogle();
    }
  }

  async signOut(): Promise<void> {
    await this.convexAuth.signOut();
  }
}
