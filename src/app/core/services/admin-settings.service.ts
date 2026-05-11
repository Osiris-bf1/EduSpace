import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AdminSettingsService {
  constructor(private http: HttpClient) {}

  uploadLogo(file: File): Observable<{ logoUrl: string }> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<{ logoUrl: string }>(`${environment.apiUrl}/admin/settings/logo`, form);
  }
}
