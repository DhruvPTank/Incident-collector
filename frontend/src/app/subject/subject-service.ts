import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { PaginationObj } from '../prasang/prasang-service';
import { tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SubjectService {

  private API_ENDPOINT = environment.API_ENDPOINT;
  http = inject(HttpClient);

  subjects: Array<{ value: string, label: string }> = [];
  getSubjects(paginationCfg: PaginationObj) {
    const params = { ...paginationCfg };
    return this.http.get<any>(this.API_ENDPOINT + '/prasang/get-subject', { params })
      .pipe(tap(r => {
        this.subjects = r.rows.map((r: any) => ({ value: r.subject_key, label: r.subject }))
      }));
  }
}
