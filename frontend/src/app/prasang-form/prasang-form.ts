import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzUploadFile, NzUploadModule } from 'ng-zorro-antd/upload';
import { Prasang, PrasangService, SubmitPrasang } from '../prasang/prasang-service';
import { tap } from 'rxjs';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { SubjectService } from '../subject/subject-service';

const min10Words: ValidatorFn = (control: AbstractControl) => {
  const val = (control as FormControl<string>)
    .value.split(' ')
    .filter((e: string) => e);
  if (val.length < 10) {
    return { words: val.length };
  }
  return null;
}

@Component({
  selector: 'app-prasang-form',
  imports: [
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzRadioModule,
    NzCardModule,
    NzUploadModule,
    NzCheckboxModule,
    NzDatePickerModule,
    NzSelectModule,
    ReactiveFormsModule,
  ],
  templateUrl: './prasang-form.html',
  styleUrl: './prasang-form.scss'
})
export class PrasangForm {

  fb = inject(NonNullableFormBuilder);
  prasang: Prasang | null = inject(NZ_MODAL_DATA, { optional: true });
  #modal = inject(NzModalRef, { optional: true });

  existingFiles = (this.prasang?.files || []).map(f => f.id.toString());
  isHorizontal = false;
  fileList = signal<Array<NzUploadFile>>(this.prasang?.files?.map(f => ({ name: f.file_name, uid: f.id.toString() })) || []);
  prasangForm = this.fb.group({
    prasangDate: [this.prasang?.prasang_date ?? ''],
    subject: [this.prasang?.subject ?? '', [Validators.required]],
    prasangTitle:[this.prasang?.prasang_title ?? ''],
    prasangDetails: [this.prasang?.details ?? '', [Validators.required, min10Words]],
  });
  prasangService = inject(PrasangService);
  subjectService = inject(SubjectService);
  subjects = signal(this.subjectService.subjects);

  disableDate(date: Date) {
    return date.valueOf() > Date.now();
  }

  get textLength() {
    const currentVal = this.prasangForm.value.prasangDetails;
    if (!currentVal) {
      return 0;
    }
    return (currentVal.split(' ').filter(e => e).length)
  }


  submitForm() {
    const payload: SubmitPrasang = {
      prasang_title: this.prasangForm.getRawValue().prasangTitle,
      prasang_details: this.prasangForm.getRawValue().prasangDetails,
      prasang_date: this.prasangForm.getRawValue().prasangDate,
      subject: this.prasangForm.getRawValue().subject,
      file: this.fileList()
    };
    this.prasangService.submitPrasang(payload)
      .pipe(tap(() => {
        this.prasangForm.reset();
        this.fileList.set([]);
      }))
      .subscribe();
  }

  updatePrasang() {
    const existing_files = this.fileList()
      .filter(f => this.existingFiles.includes(f.uid))
      .map(f => ({ name: f.name, id: Number(f.uid) }));
    const payload: SubmitPrasang = {
      prasang_details: this.prasangForm.getRawValue().prasangDetails,
      prasang_date: this.prasangForm.getRawValue().prasangDate,
      subject: this.prasangForm.getRawValue().subject,
      prasang_title:this.prasangForm.getRawValue().prasangTitle,
      file: this.fileList().filter(f => !this.existingFiles.includes(f.uid)),
      existing_files,
      prasang_id: this.prasang?.id
    };
    this.prasangService.updatePrasang(payload)
      .pipe(
        tap(_ => { this.#modal?.close(); })
      )
      .subscribe();
  }

  uploadHandler = (e: NzUploadFile) => {
    this.fileList.update(old => [...old, e]);
    return false;
  }
}
