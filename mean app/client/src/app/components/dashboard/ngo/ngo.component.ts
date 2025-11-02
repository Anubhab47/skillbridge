import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApplicationsComponent } from '../../applications/applications.component';
import { OpportunitiesComponent } from '../../opportunities/opportunities.component';
import { CreateOpportunityComponent } from '../../opportunities/create-opportunity.component';
import { MessageComponent } from '../../message/message.component';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { DashboardService, DashboardData } from '../../../core/services/dashboard.service';

@Component({
  selector: 'app-ngo-dashboard',
  standalone: true,
  imports: [CommonModule, ApplicationsComponent, OpportunitiesComponent, CreateOpportunityComponent, MessageComponent],
  templateUrl: './ngo.html',
  styleUrls: ['./ngo.component.scss']
})
export class NgoDashboardComponent implements OnInit, OnDestroy {
  activeSection: string = 'dashboard';
  loading: boolean = false;
  error: string | null = null;
  data: DashboardData | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    private router: Router,
    private dashboardService: DashboardService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    this.loading = true;
    this.error = null;
    
    this.dashboardService.getDashboardData()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.data = data;
          this.loading = false;
        },
        error: (err) => {
          this.error = 'Failed to load dashboard data';
          this.loading = false;
          console.error('Dashboard data loading error:', err);
        }
      });
  }

  onSidebar(section: string): void {
    this.activeSection = section;
  }

  onCreateOpportunity(): void {
    this.activeSection = 'create-opportunity';
  }

  onViewAllApplications(): void {
    this.activeSection = 'applications';
  }

  onViewMessages(): void {
    this.activeSection = 'messages';
  }

  onNotifications(): void {
    // Clear any stored authentication data
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // Redirect to root path
    this.router.navigate(['/']);
  }

  // trackBy function for *ngFor to improve list rendering
  trackByApplication(_index: number, app: any) {
    return app?._id || app?.id || _index;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}