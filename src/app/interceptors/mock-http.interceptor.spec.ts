import { HttpRequest, HttpResponse } from '@angular/common/http';
import { MockHttpInterceptor } from './mock-http.interceptor';
import { of } from 'rxjs';

describe('MockHttpInterceptor (fn)', () => {
  it('deve retornar sucesso no login válido', (done) => {
    const req = new HttpRequest('POST', '/login', {
      email: 'cliente@exemplo.com',
      senha: '123456',
    });
    const next = jest
      .fn()
      .mockReturnValue(of(new HttpResponse({ status: 200 })));

    MockHttpInterceptor(req, next as any).subscribe((res: any) => {
      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      done();
    });
  });

  it('deve passar adiante quando rota não for mockada', (done) => {
    const req = new HttpRequest('GET', '/rota-externa');
    const next = jest
      .fn()
      .mockReturnValue(
        of(new HttpResponse({ status: 200, body: { ok: true } }))
      );

    MockHttpInterceptor(req, next as any).subscribe((res: any) => {
      expect(next).toHaveBeenCalled();
      expect(res.body.ok).toBe(true);
      done();
    });
  });

  it('deve retornar erro no login inválido', (done) => {
    const req = new HttpRequest('POST', '/login', {
      email: 'invalido@ex.com',
      senha: 'x',
    });
    const next = jest.fn();

    MockHttpInterceptor(req, next as any).subscribe({
      next: () => {
        // não deve entrar aqui
        done.fail('Deveria falhar com credenciais inválidas');
      },
      error: (err: any) => {
        expect(err).toBeDefined();
        expect(err.status).toBe(401);
        expect(err.error?.message).toMatch(/Credenciais/);
        done();
      },
    });
  });

  it('deve retornar perfil quando existir', (done) => {
    const req = new HttpRequest('GET', '/perfil-risco/123');
    const next = jest.fn();

    MockHttpInterceptor(req, next as any).subscribe((res: any) => {
      expect(res.status).toBe(200);
      expect(res.body).toBeDefined();
      expect(res.body.perfil).toBe('Moderado');
      done();
    });
  });

  it('deve retornar 404 para perfil não encontrado', (done) => {
    const req = new HttpRequest('GET', '/perfil-risco/999');
    const next = jest.fn();

    MockHttpInterceptor(req, next as any).subscribe({
      next: () => done.fail('Deveria retornar erro 404'),
      error: (err: any) => {
        expect(err.status).toBe(404);
        expect(err.error?.message).toMatch(/Perfil/);
        done();
      },
    });
  });

  it('deve retornar lista de investimentos', (done) => {
    const req = new HttpRequest('GET', '/investimentos/123');
    const next = jest.fn();

    MockHttpInterceptor(req, next as any).subscribe((res: any) => {
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
      done();
    });
  });

  it('deve retornar produtos recomendados para perfil Moderado', (done) => {
    const req = new HttpRequest('GET', '/produtos-recomendados/Moderado');
    const next = jest.fn();

    MockHttpInterceptor(req, next as any).subscribe((res: any) => {
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.some((p: any) => p.id === 201)).toBe(true);
      done();
    });
  });

  it('deve simular investimento e retornar resultado com valorFinal', (done) => {
    const body = { valor: 1000, prazoMeses: 6, tipo: 'CDB' };
    const req = new HttpRequest('POST', '/simular-investimento', body);
    const next = jest.fn();

    MockHttpInterceptor(req, next as any).subscribe((res: any) => {
      expect(res.status).toBe(200);
      expect(res.body).toBeDefined();
      expect(res.body.valorFinal).toBeGreaterThan(body.valor);
      expect(Array.isArray(res.body.evolucaoMensal)).toBe(true);
      done();
    });
  });
});
