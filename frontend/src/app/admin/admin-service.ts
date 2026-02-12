import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { PaginationObj } from '../prasang/prasang-service';

export interface User {
  ytkid: string,
  email: string,
  is_active: boolean
}

interface UserResponse {
  count: number,
  rows: Array<User>
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  private API_ENDPOINT = environment.API_ENDPOINT;
  http = inject(HttpClient);

  getUsers(paginationCfg: PaginationObj) {
    const params = { ...paginationCfg };
    return this.http.get<UserResponse>(this.API_ENDPOINT + '/admin/users', { params });
  }
  getSubjects(paginationCfg: PaginationObj) {
    const params = { ...paginationCfg };
    return this.http.get<any>(this.API_ENDPOINT + '/prasang/get-subject', { params });
  }

  addSubject(payload: { subject_gujarati: string; subject_english: string }) {
    return this.http.post<any>(`${this.API_ENDPOINT}/admin/add-subject`, payload);
  }

}
