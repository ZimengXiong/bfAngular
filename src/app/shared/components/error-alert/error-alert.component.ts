import { Component, input } from '@angular/core';

@Component({
  selector: 'app-error-alert',
  standalone: true,
  template: `
    <div class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
      {{ message() }}
    </div>
  `,
})
export class ErrorAlertComponent {
  message = input.required<string>();
}
