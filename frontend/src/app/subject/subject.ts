import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { NzTableModule, NzTableQueryParams } from 'ng-zorro-antd/table';
import { tap, catchError, of } from 'rxjs';
import { AdminService } from '../admin/admin-service';
import { PaginationObj } from '../prasang/prasang-service';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzGridModule } from 'ng-zorro-antd/grid';

@Component({
  selector: 'app-subject',
  imports: [
    NzCardModule,
    NzEmptyModule,
    NzTableModule,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzGridModule,
    ReactiveFormsModule
  ],
  templateUrl: './subject.html',
  styleUrl: './subject.scss'
})
export class Subject {

  data = signal<Array<any>>([]);
  adminService = inject(AdminService);
  fb = inject(FormBuilder);

  // pagination
  pageIndex = signal(1);
  pageSize = signal(5);
  total = signal(0);

  // reactive form
  subjectForm: FormGroup = this.fb.group({
    subjectGujarati: ['', Validators.required],
    subjectEnglish: ['', Validators.required],
  });

  onPaginationChange(event: NzTableQueryParams) {
    const { pageSize, pageIndex, sort } = event;
    const currentSort = sort.find(item => item.value !== null);
    const sortField = (currentSort && currentSort.key) || null;
    const sortOrder = (currentSort && currentSort.value) || null;
    const paginationData: PaginationObj = { pageSize, pageIndex };
    if (sortField) paginationData.sortField = sortField;
    if (sortOrder) paginationData.sortOrder = sortOrder;
    this.pageIndex.set(pageIndex);
    this.pageSize.set(pageSize);
    this.loadData(paginationData);
  }

  loadData(paginationCfg: PaginationObj): void {
    this.adminService.getSubjects(paginationCfg)
      .pipe(
        tap((data) => {
          this.data.set(data.rows);
          this.total.set(data.count);
        }),
        catchError(err => of([]))
      )
      .subscribe();
  }

  submitForm() {
  if (this.subjectForm.invalid) {
    this.subjectForm.markAllAsTouched();
    return;
  }

  const newSubject = {
    subject_gujarati: this.subjectForm.value.subjectGujarati,
    subject_english: this.subjectForm.value.subjectEnglish,
  };

  this.adminService.addSubject(newSubject).pipe(
    tap(() => {
      this.loadData({ pageIndex: this.pageIndex(), pageSize: this.pageSize() });
      this.subjectForm.reset();
    }),
    catchError(err => {
      console.error('Error adding subject', err);
      return of(null);
    })
  ).subscribe();
}

}
