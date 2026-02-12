import { Component, inject, signal } from '@angular/core';
import { NzTableModule, NzTableQueryParams } from 'ng-zorro-antd/table';
import { tap, catchError, of } from 'rxjs';
import { PrasangService, Prasang, PaginationObj, Grade, getTagColor } from '../prasang/prasang-service';
import { CommonModule } from '@angular/common';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { ApproveRejectPrasang } from '../approve-reject-prasang/approve-reject-prasang';
import { SubjectService } from '../subject/subject-service';

@Component({
  selector: 'app-pending-prasangs',
  imports: [
    NzTableModule,
    NzEmptyModule,
    NzTagModule,
    NzIconModule,
    NzButtonModule,
    CommonModule,
    NzModalModule,
    ApproveRejectPrasang
  ],
  templateUrl: './pending-prasangs.html',
  styleUrl: './pending-prasangs.scss'
})
export class PendingPrasangs {
  prasangService = inject(PrasangService);
  subjectService = inject(SubjectService);
  prasangList = signal<Array<Prasang>>([]);
  subjects = signal(this.subjectService.subjects);

  pageIndex = signal(1);
  pageSize = signal(5);
  total = signal(0);

  modalVisible = signal(false);
  prasang = signal<Prasang | undefined>(undefined);

  getTagColor = getTagColor;

  openModal(prasang: Prasang) {
    this.modalVisible.set(true);
    this.prasang.set(prasang);
  }

  closeModal() {
    this.modalVisible.set(false);
  }

  approvePrsang() {
    const prasang = this.prasang();
    const grade = this.selectedGrade();
    if (prasang && grade) {
      this.prasangService.approvePrasang({ grade, id: prasang.id })
        .pipe(
          tap(_ => {
            this.selectedGrade.set(null);
            this.modalVisible.set(false);
            this.loadData(this.pagination());
          })
        ).subscribe();
    }
  }

  selectedGrade = signal<Grade | null>(null);
  handleGradeChange(event: Grade) {
    this.selectedGrade.set(event);
  }

  rejectPrasang() {
    const prasang = this.prasang();
    if (prasang) {
      this.prasangService.rejectPrasang(prasang.id)
        .pipe(
          tap(_ => {
            this.selectedGrade.set(null);
            this.modalVisible.set(false);
            this.loadData(this.pagination());
          })
        )
      //.subscribe();
    }
    this.modalVisible.set(false);
  }

  onPaginationChange(event: NzTableQueryParams) {
    const { pageSize, pageIndex, sort } = event;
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

  getSubjectType(sub: string) {
    return this.subjects().find(s => s.value == sub)?.label;
  } 

  onPrasangUpdate(_: any) {
    this.closeModal();
    this.loadData(this.pagination());
  }

  pagination = signal<PaginationObj>({ pageIndex: 1, pageSize: 5 });
  loadData(paginationCfg: PaginationObj): void {
    this.pagination.set(paginationCfg);
    this.prasangService.getAllPrasangs(paginationCfg)
      .pipe(
        tap((data) => {
          const prasangsList = data.rows;
          this.prasangList.set(prasangsList);
          this.total.set(data.count);
        }),
        catchError(_ => of([]))
      )
      .subscribe();
  }
}
