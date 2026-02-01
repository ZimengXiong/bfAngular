import { Component } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  template: `
    <div class="flex items-center justify-center">
      <div class="animate-spin rounded-full h-12 w-12 border-4 border-berry-600 border-t-transparent"></div>
    </div>
  `,
})
export class LoadingSpinnerComponent {}
