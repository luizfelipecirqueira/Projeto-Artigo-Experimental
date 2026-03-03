import { Component } from '@angular/core';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  template: `
    <p-toast></p-toast>
    <p-confirmDialog></p-confirmDialog>
    
    <app-navbar *ngIf="authService.isAuthenticated()"></app-navbar>
    <router-outlet></router-outlet>
  `
})
export class AppComponent {
  constructor(public authService: AuthService) {}
}
