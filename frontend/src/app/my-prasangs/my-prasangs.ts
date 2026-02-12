import { Component, inject, signal } from '@angular/core';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzListModule } from 'ng-zorro-antd/list';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { getTagColor, PaginationObj, Prasang, PrasangService, Status } from '../prasang/prasang-service';
import { catchError, of, tap } from 'rxjs';
import { grades } from '../constants';
import { NzTableModule, NzTableQueryParams } from 'ng-zorro-antd/table';
import { CommonModule } from '@angular/common';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { ReactiveFormsModule } from '@angular/forms';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { PrasangDisplay } from '../prasang-display/prasang-display';
import { SubjectService } from '../subject/subject-service';

@Component({
  selector: 'app-my-prasangs',
  imports: [
    NzListModule,
    NzIconModule,
    NzCardModule,
    NzTableModule,
    NzEmptyModule,
    NzSelectModule,
    CommonModule,
    NzPaginationModule,
    ReactiveFormsModule,
    NzSelectModule,
    NzDropDownModule,
    NzTagModule,
    NzModalModule,
    PrasangDisplay
  ],
  templateUrl: './my-prasangs.html',
  styleUrl: './my-prasangs.scss'
})
export class MyPrasangs {
  data = signal<Array<Prasang>>([]);
  prasangService = inject(PrasangService);
  subjectService = inject(SubjectService);
  subjects = signal(this.subjectService.subjects);
  grades = grades;

  // pagination
  pageIndex = signal(1);
  pageSize = signal(5);
  total = signal(0);

  prasang = signal<Prasang | undefined>(undefined);
  modalVisible = signal(false);

  onPaginationChange(event: NzTableQueryParams) {
    const { pageSize, pageIndex, sort, filter } = event;
    const currentSort = sort.find(item => item.value !== null);
    const sortField = (currentSort && currentSort.key) || null;
    const sortOrder = (currentSort && currentSort.value) || null;
    const paginationData: PaginationObj = { pageSize, pageIndex, };
    if (sortField) {
      paginationData.sortField = sortField;
    }
    if (sortOrder) {
      paginationData.sortOrder = sortOrder;
    }
    this.loadData(paginationData);
  }

  getTagColor = getTagColor;

  expandSet = signal(new Set<number>());
  onExpandChange(id: number, checked: boolean): void {
    if (checked) {
      this.expandSet.update(s => s.add(id));
    } else {
      this.expandSet.update(s => s.delete(id) ? s : s);
    }
  }

  getSubjectType(sub: string) {
    return this.subjects().find(s => s.value == sub)?.label;
  }

  gradeChange(data: Prasang, event: string) {
    console.log({ data, event });
  }

  loadData(paginationCfg: PaginationObj): void {
    this.prasangService.getPrasangs(paginationCfg)
      .pipe(
        tap((data) => {
          const prasangsList = data.rows;
          this.data.set(prasangsList);
          this.total.set(data.count);
        }),
        catchError(err => of([]))
      )
      .subscribe();
  }
}