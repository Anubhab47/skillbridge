import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApplicationsService, Application } from '../../services/application.service';


@Component({
  selector: 'app-applications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './applications.component.html',
  styleUrls: ['./applications.component.css']
})
export class ApplicationsComponent implements OnInit {
  applications: Application[] = [];
  filteredApplications: Application[] = [];
  selectedTab: string = 'all';
  searchTerm: string = '';

  constructor(private applicationsService: ApplicationsService) {}

  ngOnInit(): void {
    this.loadApplications();
  }

  loadApplications() {
    this.applicationsService.getApplications().subscribe({
      next: (data: Application[]) => {
        // Normalize id field and transform nested objects
        this.applications = data.map(a => ({
          ...a,
          id: a.id ?? a._id ?? '',
          volunteer_name: a.user?.username ?? 'Unknown',
          opportunity_title: a.opportunity?.title ?? 'Unknown',
          message: a.content ?? '',
          applied_date: new Date(a.createdAt ?? '').toLocaleDateString(),
          status: a.status ?? 'pending'
        }));
        this.filterApplications();
      },
      error: (err: any) => {
        console.error('Error loading applications:', err);
      }
    });
  }

  filterApplications() {
    let apps = this.applications;

    if (this.selectedTab !== 'all') {
      apps = apps.filter(a => a.status === this.selectedTab);
    }

    if (this.searchTerm.trim() !== '') {
      apps = apps.filter(a =>
        (a.volunteer_name || '').toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }

    this.filteredApplications = apps;
  }

  changeTab(tab: string) {
    this.selectedTab = tab;
    this.filterApplications();
  }

  acceptApplication(id?: string) {
    if (!id) {
      console.warn('acceptApplication called without id');
      return;
    }
    this.applicationsService.acceptApplication(id).subscribe(() => this.loadApplications());
  }

  rejectApplication(id?: string) {
    if (!id) {
      console.warn('rejectApplication called without id');
      return;
    }
    this.applicationsService.rejectApplication(id).subscribe(() => this.loadApplications());
  }
}
