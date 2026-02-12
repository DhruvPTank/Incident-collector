import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NzCardModule } from 'ng-zorro-antd/card';


@Component({
  selector: 'app-forbidden',
  imports: [RouterModule, NzCardModule],
  templateUrl: './forbidden.html',
  styleUrl: './forbidden.scss'
})
export class Forbidden {

}
