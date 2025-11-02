import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../services/auth.service';

export interface DashboardStats {
  activeOpportunities: number;
  totalApplications: number;
  activeVolunteers: number;
  pendingApplications: number;
}

export interface Application {
  user?: {
    username: string;
    _id: string;
  };
  volunteer_name?: string;
  opportunity?: {
    title: string;
    _id: string;
  };
  opportunity_title?: string;
  createdAt: Date;
  status: string;
  message?: string;
  content?: string;
  skills?: string[];
  _id: string;
}

export interface DashboardData {
  stats: DashboardStats;
  latestApplications: Application[];
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  // The server exposes the NGO dashboard at /api/dashboard/ngo/:ngoId
  private apiUrl = `${environment.apiUrl}/dashboard/ngo`;

  constructor(private http: HttpClient, private authService: AuthService) {}

  /**
   * Get NGO dashboard overview data including stats and recent applications
   * The backend returns a wrapper { success, message, data } where data contains
   * overview and recentApplications. Map that into the frontend DashboardData
   * shape and return only the 3 most recent applications.
   */
  getDashboardData(): Observable<DashboardData | null> {
    const currentUser = this.authService.getCurrentUser();
    const ngoId = currentUser?._id;
    if (!ngoId) {
      // No current user available (not logged in) — return null observable
      return of(null);
    }

    return this.http.get<any>(`${this.apiUrl}/${ngoId}`).pipe(
      map((res) => {
        const payload = res?.data;
        if (!payload) return null;

        const overview = payload.overview || {};
        const recent = Array.isArray(payload.recentApplications) ? payload.recentApplications : [];

        const stats: DashboardStats = {
          activeOpportunities: overview.activeOpportunities ?? 0,
          totalApplications: overview.applications ?? 0,
          activeVolunteers: overview.activeVolunteers ?? 0,
          pendingApplications: overview.pendingApplications ?? 0
        };

        const latestApplications: Application[] = recent.slice(0, 3).map((item: any) => ({
          _id: item._id,
          volunteer_name: item.volunteer?.name || item.volunteerName || 'Unknown',
          user: item.volunteer ? { username: item.volunteer.name, _id: item.volunteer._id } : undefined,
          opportunity_title: item.opportunity?.title || item.opportunityTitle || 'Unknown Opportunity',
          opportunity: item.opportunity ? { title: item.opportunity.title, _id: item.opportunity._id } : undefined,
          createdAt: item.createdAt,
          status: item.status,
          message: item.message,
          content: item.content,
          skills: item.skills || []
        }));

        return { stats, latestApplications } as DashboardData;
      })
    );
  }

  /**
   * Get detailed stats for the NGO dashboard
   */
  getStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.apiUrl}/stats`);
  }

  /**
   * Get recent applications with pagination support
   */
  getRecentApplications(page: number = 1, limit: number = 5): Observable<Application[]> {
    return this.http.get<Application[]>(`${this.apiUrl}/applications`, {
      params: { page: page.toString(), limit: limit.toString() }
    });
  }

  /**
   * Get applications count by status
   */
  getApplicationsCount(): Observable<{ [key: string]: number }> {
    return this.http.get<{ [key: string]: number }>(`${this.apiUrl}/applications/count`);
  }

  /**
   * Update application status
   */
  updateApplicationStatus(applicationId: string, status: string): Observable<Application> {
    return this.http.patch<Application>(`${this.apiUrl}/applications/${applicationId}`, { status });
  }

  /**
   * Get active opportunities count
   */
  getActiveOpportunities(): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/opportunities/active/count`);
  }

  /**
   * Get active volunteers count
   */
  getActiveVolunteers(): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/volunteers/active/count`);
  }
}