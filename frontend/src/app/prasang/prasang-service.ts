import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { NzUploadFile } from 'ng-zorro-antd/upload';
import { Auth } from '../auth';
import { grades } from '../constants';
import { environment } from '../../environments/environment';

export interface SubmitPrasang {
  prasang_id?: number,
  prasang_date?: string,
  subject: string,
  prasang_title:string,
  prasang_details: string,
  file?: Array<NzUploadFile>,
  existing_files?: Array<NzUploadFile | any>
}

interface PrasangResponse {
  count: number,
  rows: Array<Prasang>
}

export type Grade = (typeof grades)[number] | '';

export interface PrasangFile {
  id: number,
  file_name: string,
  file_path: string,
  prasang_id: number
}

export type Status = 'approved' | 'pending' | 'rejected';

export interface PaginationObj {
  pageSize: number,
  pageIndex: number,
  sortField?: string,
  sortOrder?: string
  filterKey?: string,
  filterValue?: string
}

export interface ServerFile {
  id: number,
  prasang_id: number,
  file_path: string,
  file_name: string,
}

export interface Prasang {
  id: number,
  ytkid: string,
  prasang_date: string,
  subject: string,
  prasang_title:string,
  other_subject: string | null,
  details: string,
  file_path: string | null,
  files?: Array<ServerFile>,
  status: Status,
  grade: Grade | null,
  timestamp: string
}

export function getTagColor(status: Status) {
  switch (status) {
    case 'approved':
      return 'green';
    case 'rejected':
      return 'red';
    case 'pending':
      return 'blue';
  }
}

@Injectable({
  providedIn: 'root'
})
export class PrasangService {

  private API_ENDPOINT = environment.API_ENDPOINT + '/prasang';
  private ADMIN_API_ENDPOINT = environment.API_ENDPOINT + '/admin';
  private http = inject(HttpClient);
  private auth = inject(Auth);

  submitPrasang(body: SubmitPrasang) {
    const formData = new FormData();
    const ytkid = this.auth.user()?.ytkid;

    formData.append('ytkid', ytkid || '');
    formData.append('prasang_date', body.prasang_date || '');
    formData.append('subject', body.subject);
    formData.append('prasang_title', body.prasang_title);
    formData.append('prasang_details', body.prasang_details);
    if (body.file?.length) {
      body.file.forEach(file => {
        formData.append('files', file as unknown as File, file.filename)
      })
    }
    return this.http.post(this.API_ENDPOINT + '/submit-prasang', formData);
  }

  getPrasangs(pagination: PaginationObj) {
    const params = { ytkid: this.auth.user()?.ytkid || '', ...pagination };
    return this.http.get<PrasangResponse>(this.API_ENDPOINT + '/user-prasang', { params });
  }

  approvePrasang(payload: Pick<Prasang, 'grade' | 'id'>) {
    return this.http.put(this.ADMIN_API_ENDPOINT + '/approve-prasang', payload);
  }

  rejectPrasang(id: number) {
    return this.http.put(this.ADMIN_API_ENDPOINT + '/reject-prasang', { prasangId: id });
  }

  getAllPrasangs(pagination: PaginationObj, status: Status = 'pending') {
    const params = { ...pagination };
    return this.http.get<PrasangResponse>(this.ADMIN_API_ENDPOINT + '/get-all-prasangs/' + status, { params });
  }

  getPrasangFiles(id: number) {
    return this.http.get<Array<PrasangFile>>(this.API_ENDPOINT + '/prasang-files/' + id);
  }

  downloadFile(file: PrasangFile) {
    return this.http.get(file.file_path + '/' + file.file_name, { responseType: 'blob' });
  }

  updatePrasang(data: SubmitPrasang) {
    const formData = new FormData();
    formData.append('prasang_id', (data.prasang_id || 0).toString());
    formData.append('prasang_date', data.prasang_date || '');
    formData.append('subject', data.subject);
    formData.append('prasang_title', data.prasang_title);
    formData.append('prasang_details', data.prasang_details);

    formData.append('existing_files', JSON.stringify(data.existing_files));

    if (data.file?.length) {
      data.file.forEach(file => {
        formData.append('files', file as unknown as File, file.filename)
      })
    }
    return this.http.put(this.ADMIN_API_ENDPOINT + '/update-prasang', formData);
  }

}
