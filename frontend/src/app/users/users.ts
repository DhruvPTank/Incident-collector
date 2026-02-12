import { Component, inject, signal } from '@angular/core';
import { AdminService } from '../admin/admin-service';
import { User } from '../admin/admin-service';
import { NzTableModule, NzTableQueryParams } from 'ng-zorro-antd/table';
import { PaginationObj } from '../prasang/prasang-service';
import { catchError, of, tap } from 'rxjs';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzTagModule } from 'ng-zorro-antd/tag';

@Component({
  selector: 'app-users',
  imports: [
    NzCardModule,
    NzTableModule,
    NzButtonModule,
    NzEmptyModule,
    NzTagModule
  ],
  templateUrl: './users.html',
  styleUrl: './users.scss'
})
export class Users {
  data = signal<Array<User>>([]);
  adminService = inject(AdminService);

  // pagination
  pageIndex = signal(1);
  pageSize = signal(5);
  total = signal(0);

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

  loadData(paginationCfg: PaginationObj): void {
    this.adminService.getUsers(paginationCfg)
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
