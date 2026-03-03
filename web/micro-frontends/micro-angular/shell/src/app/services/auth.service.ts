import { Injectable } from '@angular/core';
import axios from 'axios';
import { BehaviorSubject } from 'rxjs';

export interface User {
  userId: number;
  fullName: string;
  email: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSubject = new BehaviorSubject<User | null>(null);
  private tokenSubject = new BehaviorSubject<string | null>(null);

  user$ = this.userSubject.asObservable();
  token$ = this.tokenSubject.asObservable();

  constructor() {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');

    if (storedUser && storedToken) {
      this.userSubject.next(JSON.parse(storedUser));
      this.tokenSubject.next(storedToken);
    }
  }

  async login(email: string, password: string): Promise<void> {
    const { data } = await axios.post('http://localhost:5001/api/accounts/login', {
      email,
      password
    });

    this.userSubject.next(data.user);
    this.tokenSubject.next(data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    localStorage.setItem('token', data.token);
  }

  async register(fullName: string, email: string, password: string): Promise<void> {
    const { data } = await axios.post('http://localhost:5001/api/accounts/register', {
      fullName,
      email,
      password
    });

    this.userSubject.next(data.user);
    this.tokenSubject.next(data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    localStorage.setItem('token', data.token);
  }

  logout(): void {
    this.userSubject.next(null);
    this.tokenSubject.next(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  }

  isAuthenticated(): boolean {
    return !!this.tokenSubject.value;
  }

  getUser(): User | null {
    return this.userSubject.value;
  }

  getToken(): string | null {
    return this.tokenSubject.value;
  }
}
