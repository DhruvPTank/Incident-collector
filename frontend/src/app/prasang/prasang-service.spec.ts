import { TestBed } from '@angular/core/testing';

import { PrasangService } from './prasang-service';

describe('PrasangService', () => {
  let service: PrasangService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PrasangService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
