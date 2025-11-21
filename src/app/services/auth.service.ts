import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { LoginResponse, User } from '../models';
import { HttpService } from './http.service';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private httpService: HttpService,
    private storage: StorageService
  ) {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage(): void {
    const user = this.storage.getItem<User>('user');
    if (user) {
      this.currentUserSubject.next(user);
    }
  }

  login(email: string, senha: string): Observable<LoginResponse> {
    return this.httpService.login(email, senha).pipe(
      tap((response) => {
        const user: User = {
          clienteId: response.clienteId,
          email,
          token: response.token,
        };
        this.storage.setItem('user', user);
        this.currentUserSubject.next(user);
      })
    );
  }

  logout(): void {
    this.storage.removeItem('user');
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }
}
