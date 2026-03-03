import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule } from '@angular/forms';

// PrimeNG
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

import { AccountsComponent } from './accounts.component';

const routes: Routes = [
  { path: '', component: AccountsComponent }
];

@NgModule({
  declarations: [AccountsComponent],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
    CardModule,
    ButtonModule,
    TagModule,
    DialogModule,
    DropdownModule,
    ProgressSpinnerModule,
    ToastModule
  ],
  providers: [MessageService]
})
export class AccountsModule { }
