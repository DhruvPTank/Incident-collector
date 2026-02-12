import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrasangForm } from './prasang-form';

describe('PrasangForm', () => {
  let component: PrasangForm;
  let fixture: ComponentFixture<PrasangForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PrasangForm]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PrasangForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
