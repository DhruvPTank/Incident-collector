import { Component, inject, input, signal } from '@angular/core';
import { NzTableModule, NzTableQueryParams } from 'ng-zorro-antd/table';
import { tap, catchError, of } from 'rxjs';
import { PrasangService, Prasang, Status, PaginationObj, getTagColor } from '../prasang/prasang-service';
import { CommonModule } from '@angular/common';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { PrasangDisplay } from '../prasang-display/prasang-display';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { PrasangForm } from '../prasang-form/prasang-form';
import { SubjectService } from '../subject/subject-service';

@Component({
  selector: 'app-approved-prasangs',
  imports: [
    NzTableModule,
    NzEmptyModule,
    NzTagModule,
    NzIconModule,
    NzButtonModule,
    NzMenuModule,
    NzDropDownModule,
    NzModalModule,
    CommonModule,
    NzModalModule,
    PrasangDisplay
  ],
  templateUrl: './approved-prasangs.html',
  styleUrl: './approved-prasangs.scss'
})
export class ApprovedPrasangs {
  prasangService = inject(PrasangService);
  modal = inject(NzModalService);
  subjectService = inject(SubjectService);
  prasangList = signal<Array<Prasang>>([]);
  subjects = signal(this.subjectService.subjects);
  status = input<Status>('approved');

  pageIndex = signal(1);
  pageSize = signal(5);
  total = signal(0);

  getTagColor = getTagColor;
  prasang = signal<Prasang | undefined>(undefined);
  modalVisible = signal(false);

  filterSubject = this.subjectService.subjects.filter(p => p.value).map(p => ({ ...p, text: p.label }));
  currentPage = signal<PaginationObj>({ pageIndex: 1, pageSize: 5 });

  onPaginationChange(event: NzTableQueryParams) {
    const { pageSize, pageIndex, sort, filter } = event;
    const filterKey = filter[0].key;
    const filterValue = filter[0].value;
    const currentSort = sort.find(item => item.value !== null);
    const sortField = (currentSort && currentSort.key) || null;
    const sortOrder = (currentSort && currentSort.value) || null;
    const paginationData: PaginationObj = { pageSize, pageIndex, filterKey, filterValue };
    if (sortField) {
      paginationData.sortField = sortField;
    }
    if (sortOrder) {
      paginationData.sortOrder = sortOrder;
    }
    this.loadData(paginationData);
  }

  getSubjectType(sub: string) {
    return this.subjects().find(s => s.value == sub)?.label;
  }

  loadData(paginationCfg: PaginationObj): void {
    this.prasangService.getAllPrasangs(paginationCfg, this.status())
      .pipe(
        tap((data) => {
          const prasangsList = data.rows;
          this.prasangList.set(prasangsList);
          this.total.set(data.count);
        }),
        catchError(err => of([]))
      )
      .subscribe();
  }
  editPrasang(data: Prasang) {
    this.modal.create({
      nzContent: PrasangForm,
      nzFooter: null,
      nzTitle: 'Update Prasang',
      nzData: data
    })
      .afterClose
      .pipe(tap(_ => this.loadData(this.currentPage())))
      .subscribe();
  }
}
