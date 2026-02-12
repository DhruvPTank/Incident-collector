import { Component } from '@angular/core';
import { ApprovedPrasangs } from "../approved-prasangs/approved-prasangs";

@Component({
  selector: 'app-rejected-prasangs',
  imports: [ApprovedPrasangs],
  templateUrl: './rejected-prasangs.html',
  styleUrl: './rejected-prasangs.scss'
})
export class RejectedPrasangs {

}
