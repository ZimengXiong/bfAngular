import { Component } from '@angular/core';
import { AdminLayoutComponent } from '../../components/admin-layout/admin-layout.component';
import { DashboardOverviewComponent } from '../../components/dashboard-overview/dashboard-overview.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [AdminLayoutComponent, DashboardOverviewComponent],
  template: `
    <app-admin-layout title="Dashboard">
      <app-dashboard-overview />
    </app-admin-layout>
  `,
})
export class DashboardComponent {}
