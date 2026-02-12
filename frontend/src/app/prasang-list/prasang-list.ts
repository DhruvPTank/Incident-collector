import { Component } from '@angular/core';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { RouterModule } from '@angular/router';
import { PendingPrasangs } from "../pending-prasangs/pending-prasangs";
import { ApprovedPrasangs } from "../approved-prasangs/approved-prasangs";
import { CommonModule } from '@angular/common';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-prasang-list',
  imports: [
    NzTabsModule,
    NzCardModule,
    RouterModule,
    PendingPrasangs,
    CommonModule,
    ApprovedPrasangs
  ],
  templateUrl: './prasang-list.html',
  styleUrl: './prasang-list.scss'
})
export class PrasangList { 
  downloadLink = environment.API_ENDPOINT + '/prasang/download-prasang?token='+ localStorage.getItem('token');
}
