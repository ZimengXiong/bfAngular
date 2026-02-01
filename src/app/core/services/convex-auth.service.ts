import { Injectable, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ConvexAuthProvider, injectConvex } from 'convex-angular';

const STORAGE_KEY = '__convexAuthJWT';
const REFRESH_TOKEN_KEY = '__convexAuthRefreshToken';

/**
 * Custom auth provider for @convex-dev/auth integration
 * This service manages authentication state with Convex's built-in auth system
 *
 * Note: This implementation handles OAuth callback and token storage manually
 * since @convex-dev/auth is primarily designed for React.
 */
@Injectable({ providedIn: 'root' })
export class ConvexAuthService implements ConvexAuthProvider {
  private platformId = inject(PLATFORM_ID);
  private convex = injectConvex();

  // Auth state signals
  readonly isLoading = signal(true);
  readonly isAuthenticated = signal(false);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.initializeAuth();
    } else {
      this.isLoading.set(false);
    }
  }

  private async initializeAuth() {
    try {
      // Check for OAuth callback in URL
      await this.handleOAuthCallback();

      // Check if we have a stored token
      const token = this.getStoredToken();
      if (token) {
        this.isAuthenticated.set(true);
      }

      this.isLoading.set(false);
    } catch (error) {
      console.error('[ConvexAuthService] Failed to initialize auth:', error);
      this.isLoading.set(false);
    }
  }

  private async handleOAuthCallback(): Promise<void> {
    // Check URL for OAuth callback parameters
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');

    if (code) {
      try {
        // Exchange code for token via Convex auth endpoint
        // The token exchange is handled by @convex-dev/auth on the backend
        // For now, we just clear the URL params
        window.history.replaceState({}, '', window.location.pathname);
      } catch (error) {
        console.error('[ConvexAuthService] OAuth callback failed:', error);
      }
    }
  }

  private getStoredToken(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }

  private setStoredToken(token: string | null): void {
    try {
      if (token) {
        localStorage.setItem(STORAGE_KEY, token);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }

  async fetchAccessToken({ forceRefreshToken }: { forceRefreshToken: boolean }): Promise<string | null> {
    // Return the stored JWT token for Convex client authentication
    const token = this.getStoredToken();

    if (token) {
      // Update auth state
      this.isAuthenticated.set(true);
    }

    return token;
  }

  /**
   * Sign in with Google OAuth
   * Redirects to the Convex OAuth endpoint which handles the Google OAuth flow
   */
  async signInWithGoogle(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      throw new Error('Cannot sign in on server');
    }

    try {
      // Get the Convex URL from the client
      const convexUrl = (this.convex as any).address || '';
      const siteUrl = window.location.origin;

      // Build the OAuth URL for Google via Convex auth
      // The auth flow is: frontend -> Convex auth endpoint -> Google -> Convex callback -> frontend
      const authUrl = `${convexUrl.replace('.convex.cloud', '.convex.site')}/api/auth/signin/google?redirectTo=${encodeURIComponent(siteUrl)}`;

      // Redirect to the OAuth flow
      window.location.href = authUrl;
    } catch (error) {
      console.error('[ConvexAuthService] Google sign in failed:', error);
      throw error;
    }
  }

  /**
   * Sign out the current user
   */
  async signOut(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      throw new Error('Cannot sign out on server');
    }

    try {
      // Clear stored tokens
      this.setStoredToken(null);
      localStorage.removeItem(REFRESH_TOKEN_KEY);

      // Update state
      this.isAuthenticated.set(false);

      // Optionally call the Convex signout endpoint
      const convexUrl = (this.convex as any).address || '';
      const signoutUrl = `${convexUrl.replace('.convex.cloud', '.convex.site')}/api/auth/signout`;

      // Fire and forget signout request
      fetch(signoutUrl, { method: 'POST', credentials: 'include' }).catch(() => {});
    } catch (error) {
      console.error('[ConvexAuthService] Sign out failed:', error);
      throw error;
    }
  }
}
