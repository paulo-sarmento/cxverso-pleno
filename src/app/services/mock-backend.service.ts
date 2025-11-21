import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpResponse,
  HttpHandler,
  HttpEvent,
} from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { delay, mergeMap } from 'rxjs/operators';
import {
  Investment,
  Product,
  RiskProfile,
  SimulationRequest,
  SimulationResponse,
  LoginRequest,
  LoginResponse,
  MonthlyEvolution,
} from '../models';

@Injectable({
  providedIn: 'root',
})
export class MockBackendService {
  private readonly DELAY_MS = 500;

  // Mock data
  private mockProfiles: { [key: number]: RiskProfile } = {
    123: {
      clienteId: 123,
      perfil: 'Moderado',
      descricao: 'Perfil equilibrado entre segurança e rentabilidade.',
      pontuacao: 65,
    },
  };

  private mockInvestments: { [key: number]: Investment[] } = {
    123: [
      {
        id: 1,
        tipo: 'CDB',
        valor: 5000,
        rentabilidade: 0.12,
        data: '2025-01-15',
      },
      {
        id: 2,
        tipo: 'Fundo Multimercado',
        valor: 3000,
        rentabilidade: 0.08,
        data: '2025-03-10',
      },
      {
        id: 3,
        tipo: 'Tesouro Direto',
        valor: 8000,
        rentabilidade: 0.1,
        data: '2024-11-20',
      },
      {
        id: 4,
        tipo: 'LCI',
        valor: 4500,
        rentabilidade: 0.09,
        data: '2025-02-05',
      },
    ],
  };

  private mockProducts: { [key: string]: Product[] } = {
    Conservador: [
      {
        id: 101,
        nome: 'CDB Caixa 2026',
        tipo: 'CDB',
        rentabilidade: 0.1,
        risco: 'Baixo',
      },
      {
        id: 102,
        nome: 'LCI Renda Fixa',
        tipo: 'LCI',
        rentabilidade: 0.09,
        risco: 'Baixo',
      },
      {
        id: 103,
        nome: 'Tesouro Selic 2027',
        tipo: 'Tesouro Direto',
        rentabilidade: 0.11,
        risco: 'Baixo',
      },
    ],
    Moderado: [
      {
        id: 201,
        nome: 'CDB Caixa 2026',
        tipo: 'CDB',
        rentabilidade: 0.13,
        risco: 'Baixo',
      },
      {
        id: 202,
        nome: 'Fundo Multimercado Equilibrado',
        tipo: 'Fundo',
        rentabilidade: 0.15,
        risco: 'Médio',
      },
      {
        id: 203,
        nome: 'LCA Agro 2026',
        tipo: 'LCA',
        rentabilidade: 0.12,
        risco: 'Médio',
      },
      {
        id: 204,
        nome: 'Tesouro IPCA+ 2029',
        tipo: 'Tesouro Direto',
        rentabilidade: 0.14,
        risco: 'Médio',
      },
    ],
    Agressivo: [
      {
        id: 301,
        nome: 'Fundo Agressivo XPTO',
        tipo: 'Fundo',
        rentabilidade: 0.18,
        risco: 'Alto',
      },
      {
        id: 302,
        nome: 'Fundo Ações Brasil',
        tipo: 'Fundo',
        rentabilidade: 0.22,
        risco: 'Alto',
      },
      {
        id: 303,
        nome: 'Fundo Multimercado Agressivo',
        tipo: 'Fundo',
        rentabilidade: 0.2,
        risco: 'Alto',
      },
    ],
  };

  private mockUsers = [
    { email: 'cliente@exemplo.com', senha: '123456', clienteId: 123 },
    { email: 'investidor@caixa.com', senha: 'senha123', clienteId: 124 },
  ];

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const { url, method, headers, body } = request;

    return of(null).pipe(
      delay(this.DELAY_MS),
      mergeMap(() => {
        if (url.includes('login') && method === 'POST') {
          const loginRequest = body as LoginRequest;
          const user = this.mockUsers.find(
            (u) =>
              u.email === loginRequest.email && u.senha === loginRequest.senha
          );

          if (user) {
            const response: LoginResponse = {
              token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock.token',
              clienteId: user.clienteId,
            };
            return of(new HttpResponse({ status: 200, body: response }));
          }
          return throwError(() => ({
            status: 401,
            statusText: 'Unauthorized',
          }));
        }

        // GET perfil-risco/{clienteId}
        if (url.match(/\/perfil-risco\/\d+$/) && method === 'GET') {
          const clienteId = parseInt(url.split('/').pop() || '0');
          const profile = this.mockProfiles[clienteId];
          if (profile) {
            return of(new HttpResponse({ status: 200, body: profile }));
          }
          return throwError(() => ({ status: 404, statusText: 'Not Found' }));
        }

        // GET investimentos/{clienteId}
        if (url.match(/\/investimentos\/\d+$/) && method === 'GET') {
          const clienteId = parseInt(url.split('/').pop() || '0');
          const investments = this.mockInvestments[clienteId] || [];
          return of(new HttpResponse({ status: 200, body: investments }));
        }

        // GET produtos-recomendados/{perfil}
        if (url.match(/\/produtos-recomendados\//) && method === 'GET') {
          const perfil = url.split('/').pop() || '';
          const products = this.mockProducts[perfil] || [];
          return of(new HttpResponse({ status: 200, body: products }));
        }

        // POST simular-investimento
        if (url.includes('/simular-investimento') && method === 'POST') {
          const simRequest = body as SimulationRequest;
          return this.simulateInvestment(simRequest);
        }

        return next.handle(request);
      })
    );
  }

  private simulateInvestment(
    request: SimulationRequest
  ): Observable<HttpResponse<SimulationResponse>> {
    const { valor, prazoMeses, tipo } = request;

    const rentabilidades: { [key: string]: number } = {
      CDB: 0.12,
      LCI: 0.09,
      LCA: 0.1,
      'Tesouro Direto': 0.11,
      Fundo: 0.15,
      'Fundo Multimercado': 0.15,
      'Fundo Agressivo': 0.18,
    };

    const taxaAnual = rentabilidades[tipo] || 0.1;
    const taxaMensal = Math.pow(1 + taxaAnual, 1 / 12) - 1;

    const evolucaoMensal: MonthlyEvolution[] = [];
    let valorAtual = valor;

    for (let mes = 1; mes <= prazoMeses; mes++) {
      const rendimento = valorAtual * taxaMensal;
      valorAtual += rendimento;
      evolucaoMensal.push({
        mes,
        valor: Math.round(valorAtual * 100) / 100,
        rendimento: Math.round(rendimento * 100) / 100,
      });
    }

    const response: SimulationResponse = {
      valorFinal: Math.round(valorAtual * 100) / 100,
      rentabilidade: taxaAnual,
      detalhes: `Simulação baseada em ${tipo} com taxa de ${(
        taxaAnual * 100
      ).toFixed(2)}% ao ano.`,
      evolucaoMensal,
    };

    return of(new HttpResponse({ status: 200, body: response }));
  }
}
