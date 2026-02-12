import { Component, inject, input, OnInit, signal } from '@angular/core';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { CommonModule } from '@angular/common';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSegmentedModule } from 'ng-zorro-antd/segmented';
import { FormsModule } from '@angular/forms';
import { NzCardModule } from 'ng-zorro-antd/card';
import { getTagColor, Prasang, PrasangFile, PrasangService } from '../prasang/prasang-service';
import { tap } from 'rxjs';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { SubjectService } from '../subject/subject-service';


@Component({
  selector: 'app-prasang-display',
  imports: [
    NzDescriptionsModule,
    NzButtonModule,
    NzCardModule,
    NzSegmentedModule,
    NzTagModule,
    FormsModule,
    CommonModule,
  ],
  templateUrl: './prasang-display.html',
  styleUrl: './prasang-display.scss'
})
export class PrasangDisplay implements OnInit {

  prasangService = inject(PrasangService);
  subjectService = inject(SubjectService);
  prasang = input.required<Prasang>();
  files = signal<Array<PrasangFile>>([]);

  getTagcolor = getTagColor;

  getSubjectType(sub: string) {
    return this.subjectService.subjects.find(s => s.value == sub)?.label || '';
  }

  ngOnInit(): void {
    const prasang = this.prasang();
    if (prasang) {
      this.prasangService.getPrasangFiles(prasang.id)
        .pipe(tap(r => this.files.set(r)))
        .subscribe();
    }
  }

}
