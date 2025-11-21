import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { runInInjectionContext, Injector } from '@angular/core';
import { AuthGuard } from './auth.guard';

describe('AuthGuard', () => {
  it('retorna true quando usuário autenticado', () => {
    const mockAuth: any = { isAuthenticated: () => true };
    const mockRouter: any = { navigate: jest.fn() };

    const injector = Injector.create({
      providers: [
        { provide: AuthService, useValue: mockAuth },
        { provide: Router, useValue: mockRouter },
      ],
    });

    const result = runInInjectionContext(injector, () =>
      AuthGuard(null as any, null as any)
    );
    expect(result).toBe(true);
    expect(mockRouter.navigate).not.toHaveBeenCalled();
  });

  it('redireciona para /login quando não autenticado', () => {
    const mockAuth: any = { isAuthenticated: () => false };
    const mockRouter: any = { navigate: jest.fn() };

    const injector = Injector.create({
      providers: [
        { provide: AuthService, useValue: mockAuth },
        { provide: Router, useValue: mockRouter },
      ],
    });

    const result = runInInjectionContext(injector, () =>
      AuthGuard(null as any, null as any)
    );
    expect(result).toBe(false);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/login']);
  });
});
