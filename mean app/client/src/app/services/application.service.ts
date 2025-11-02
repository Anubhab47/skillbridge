import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface User {
  _id: string;
  username: string;
  email: string;
}

export interface Opportunity {
  _id: string;
  title: string;
  description: string;
}

export interface Application {
  id?: string;
  _id?: string;
  user?: User;
  opportunity?: Opportunity;
  volunteer_name?: string;
  opportunity_title?: string;
  applied_date?: string;
  message?: string;
  content?: string;
  skills?: string[];
  status?: 'pending' | 'accepted' | 'rejected';
  viewed?: boolean;
  accepted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface DashboardData {
  applications: {
    totalReceived: number;
    pendingCount: number;
  };
  volunteers: number;
  opportunities: number;
  latestApplications: Application[];
}

@Injectable({ providedIn: 'root' })
export class ApplicationsService {
  private base = '/api/applications';
  private dashboardBase = '/api/dashboard';

  constructor(private http: HttpClient) {}

  getApplications(): Observable<Application[]> {
    return this.http.get<{data: Application[], pagination: any}>(this.base)
      .pipe(
        map(response => response.data)
      );
  }

  getApplicationById(id: string): Observable<Application> {
    return this.http.get<Application>(`${this.base}/${id}`);
  }

  getDashboardData(): Observable<DashboardData> {
    return this.http.get<DashboardData>(`${this.dashboardBase}/ngo`);
  }

  acceptApplication(id: string): Observable<any> {
    return this.http.patch(`${this.base}/${id}/accept`, {});
  }

  rejectApplication(id: string): Observable<any> {
    return this.http.patch(`${this.base}/${id}/reject`, {});
  }
}
