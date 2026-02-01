import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideConvex, provideConvexAuth, CONVEX_AUTH, CONVEX_AUTH_GUARD_CONFIG } from 'convex-angular';

import { routes } from './app.routes';
import { ConvexAuthService } from './core/services/convex-auth.service';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideConvex(environment.convexUrl),
    { provide: CONVEX_AUTH, useClass: ConvexAuthService },
    provideConvexAuth(),
    {
      provide: CONVEX_AUTH_GUARD_CONFIG,
      useValue: { loginRoute: '/login' },
    },
  ]
};
