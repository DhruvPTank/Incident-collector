import { CommonModule } from '@angular/common';
import { Component, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { NzSegmentedModule } from 'ng-zorro-antd/segmented';
import { tap } from 'rxjs';
import { grades } from '../constants';
import { PrasangService, Prasang, Grade } from '../prasang/prasang-service';
import { PrasangDisplay } from '../prasang-display/prasang-display';
import { SubjectService } from '../subject/subject-service';

@Component({
  selector: 'app-approve-reject-prasang',
  imports: [
    NzDescriptionsModule,
    NzButtonModule,
    NzCardModule,
    NzSegmentedModule,
    FormsModule,
    CommonModule,
    PrasangDisplay
  ],
  templateUrl: './approve-reject-prasang.html',
  styleUrl: './approve-reject-prasang.scss'
})
export class ApproveRejectPrasang {

  prasangService = inject(PrasangService);
  subjectService = inject(SubjectService);
  prasang = input.required<Prasang>();
  grades: Array<string> = grades.map(g => g);
  selectedGrade = signal<Grade>('');
  onDone = output<'approved' | 'rejected'>();

  getSubjectType(sub: string) {
    return this.subjectService.subjects.find(s => s.value == sub)?.label || '';
  }

  approvePrasang() {
    const grade = this.selectedGrade();
    const id = this.prasang().id;
    if (grade && id) {
      this.prasangService.approvePrasang({ grade, id })
        .pipe(tap(_ => this.onDone.emit('approved')))
        .subscribe();
    }
  }

  rejectPrasang() {
    this.prasangService.rejectPrasang(this.prasang().id)
      .pipe(tap(_ => this.onDone.emit('rejected')))
      .subscribe();
  }

}
