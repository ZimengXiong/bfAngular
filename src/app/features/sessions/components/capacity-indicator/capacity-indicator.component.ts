import { Component, input, computed } from '@angular/core';

@Component({
  selector: 'app-capacity-indicator',
  standalone: true,
  template: `
    <div class="flex items-center gap-2">
      <div class="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
        <div
          class="h-full rounded-full transition-all duration-300"
          [class]="barColorClass()"
          [style.width.%]="fillPercentage()"
        ></div>
      </div>
      <span class="text-sm font-medium" [class]="textColorClass()">
        {{ spotsRemaining() }}/{{ capacity() }}
      </span>
    </div>
  `,
})
export class CapacityIndicatorComponent {
  capacity = input.required<number>();
  enrolledCount = input.required<number>();

  spotsRemaining = computed(() => this.capacity() - this.enrolledCount());
  fillPercentage = computed(() => (this.enrolledCount() / this.capacity()) * 100);

  barColorClass = computed(() => {
    const remaining = this.spotsRemaining();
    if (remaining <= 0) return 'bg-red-500';
    if (remaining <= 5) return 'bg-orange-500';
    return 'bg-green-500';
  });

  textColorClass = computed(() => {
    const remaining = this.spotsRemaining();
    if (remaining <= 0) return 'text-red-600';
    if (remaining <= 5) return 'text-orange-600';
    return 'text-gray-600';
  });
}
