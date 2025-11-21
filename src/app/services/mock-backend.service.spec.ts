import { HttpRequest, HttpHandler, HttpResponse } from '@angular/common/http';
import { MockBackendService } from './mock-backend.service';
import { of, throwError } from 'rxjs';

describe('MockBackendService', () => {
  let service: MockBackendService;

  beforeEach(() => {
    service = new MockBackendService();
  });

  it('deve autenticar com credenciais válidas', (done) => {
    const req = new HttpRequest('POST', '/login', {
      email: 'cliente@exemplo.com',
      senha: '123456',
    });
    const next: HttpHandler = {
      handle: () => of(new HttpResponse({ status: 500 })),
    };

    service.intercept(req, next).subscribe((event: any) => {
      expect(event instanceof HttpResponse).toBe(true);
      expect(event.status).toBe(200);
      expect(event.body.token).toBeDefined();
      expect(event.body.clienteId).toBeDefined();
      done();
    });
  });

  it('deve retornar 401 para credenciais inválidas', (done) => {
    const req = new HttpRequest('POST', '/login', { email: 'x', senha: 'y' });
    const next: HttpHandler = {
      handle: () => of(new HttpResponse({ status: 500 })),
    };

    service.intercept(req, next).subscribe({
      next: () => {
        // não deve entrar aqui
      },
      error: (err) => {
        expect(err.status).toBe(401);
        done();
      },
    });
  });

  it('deve retornar perfil de risco existente', (done) => {
    const req = new HttpRequest('GET', '/perfil-risco/123');
    const next: HttpHandler = {
      handle: () => of(new HttpResponse({ status: 500 })),
    };

    service.intercept(req, next).subscribe((event: any) => {
      expect(event.status).toBe(200);
      expect(event.body.perfil).toBe('Moderado');
      done();
    });
  });

  it('deve retornar produtos recomendados para perfil', (done) => {
    const req = new HttpRequest('GET', '/produtos-recomendados/Moderado');
    const next: HttpHandler = {
      handle: () => of(new HttpResponse({ status: 500 })),
    };

    service.intercept(req, next).subscribe((event: any) => {
      expect(event.status).toBe(200);
      expect(Array.isArray(event.body)).toBe(true);
      expect(event.body.length).toBeGreaterThan(0);
      done();
    });
  });

  it('deve retornar lista de investimentos', (done) => {
    const req = new HttpRequest('GET', '/investimentos/123');
    const next: HttpHandler = {
      handle: () => of(new HttpResponse({ status: 500 })),
    };

    service.intercept(req, next).subscribe((event: any) => {
      expect(event.status).toBe(200);
      expect(Array.isArray(event.body)).toBe(true);
      expect(event.body.length).toBeGreaterThan(0);
      done();
    });
  });

  it('deve retornar 404 quando perfil não existir', (done) => {
    const req = new HttpRequest('GET', '/perfil-risco/999');
    const next: HttpHandler = {
      handle: () => of(new HttpResponse({ status: 500 })),
    };

    service.intercept(req, next).subscribe({
      next: () => done.fail('Deveria retornar 404'),
      error: (err: any) => {
        expect(err.status).toBe(404);
        done();
      },
    });
  });

  it('deve passar adiante quando rota não for mockada', (done) => {
    const req = new HttpRequest('GET', '/rota-externa');
    const next: HttpHandler = {
      handle: () => of(new HttpResponse({ status: 204 })),
    };

    service.intercept(req, next).subscribe((event: any) => {
      expect(event.status).toBe(204);
      done();
    });
  });

  it('simulação deve retornar resultado coerente', (done) => {
    const body = { valor: 1000, prazoMeses: 2, tipo: 'CDB' };
    const req = new HttpRequest('POST', '/simular-investimento', body);
    const next: HttpHandler = {
      handle: () => of(new HttpResponse({ status: 500 })),
    };

    service.intercept(req, next).subscribe((event: any) => {
      expect(event.status).toBe(200);
      expect(event.body.valorFinal).toBeDefined();
      expect(event.body.rentabilidade).toBeDefined();
      expect(event.body.evolucaoMensal.length).toBe(2);
      done();
    });
  });
});
