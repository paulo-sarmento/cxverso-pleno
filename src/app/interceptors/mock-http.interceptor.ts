import {
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
  HttpResponse,
} from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';

// ==================== MOCKS ====================

const DELAY_MS = 500;

const mockUsers = [
  { email: 'cliente@exemplo.com', senha: '123456', clienteId: 123 },
  { email: 'investidor@caixa.com', senha: 'senha123', clienteId: 124 },
];

const mockProfiles: { [key: number]: any } = {
  123: {
    clienteId: 123,
    perfil: 'Moderado',
    descricao: 'Perfil equilibrado entre segurança e rentabilidade.',
    pontuacao: 65,
  },
};

const mockInvestments: { [key: number]: any[] } = {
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

const mockProducts: { [key: string]: any[] } = {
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

// ==================== SIMULAÇÃO ====================

function simulateInvestment(request: any): any {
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

  const evolucaoMensal: any[] = [];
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

  return {
    valorFinal: Math.round(valorAtual * 100) / 100,
    rentabilidade: taxaAnual,
    detalhes: `Simulação baseada em ${tipo} com taxa de ${(
      taxaAnual * 100
    ).toFixed(2)}% ao ano.`,
    evolucaoMensal,
  };
}

// ==================== INTERCEPTOR ====================

export const MockHttpInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
): Observable<any> => {
  console.log(`🔵 [MockHttpInterceptor] ${req.method} ${req.url}`);

  const { url, method, body } = req;

  // ============ LOGIN ============
  if (url.includes('/login') && method === 'POST') {
    const user = mockUsers.find(
      (u) => u.email === body.email && u.senha === body.senha
    );

    if (user) {
      const response = {
        token: 'mock.token.' + Date.now(),
        clienteId: user.clienteId,
      };

      console.log('✅ Login bem-sucedido:', response);

      return of(new HttpResponse({ status: 200, body: response })).pipe(
        delay(DELAY_MS)
      );
    }

    console.error('❌ Login falhou: credenciais inválidas');

    return throwError(() => ({
      status: 401,
      statusText: 'Unauthorized',
      error: { message: 'Credenciais inválidas' },
    })).pipe(delay(DELAY_MS));
  }

  // ============ PERFIL DE RISCO ============
  if (url.match(/\/perfil-risco\/\d+$/) && method === 'GET') {
    const clienteId = parseInt(url.split('/').pop() || '0');
    const profile = mockProfiles[clienteId];

    if (profile) {
      console.log('✅ Perfil retornado:', profile);
      return of(new HttpResponse({ status: 200, body: profile })).pipe(
        delay(DELAY_MS)
      );
    }

    return throwError(() => ({
      status: 404,
      statusText: 'Not Found',
      error: { message: 'Perfil não encontrado' },
    })).pipe(delay(DELAY_MS));
  }

  // ============ INVESTIMENTOS ============
  if (url.match(/\/investimentos\/\d+$/) && method === 'GET') {
    const clienteId = parseInt(url.split('/').pop() || '0');
    const investments = mockInvestments[clienteId] || [];

    console.log(`✅ Investimentos retornados: ${investments.length} itens`);

    return of(new HttpResponse({ status: 200, body: investments })).pipe(
      delay(DELAY_MS)
    );
  }

  // ============ PRODUTOS RECOMENDADOS ============
  if (url.match(/\/produtos-recomendados\/\w+$/) && method === 'GET') {
    const perfil = url.split('/').pop() || '';
    const products = mockProducts[perfil] || [];

    console.log(`✅ Produtos retornados: ${products.length} itens`);

    return of(new HttpResponse({ status: 200, body: products })).pipe(
      delay(DELAY_MS)
    );
  }

  // ============ SIMULAÇÃO ============
  if (url.includes('/simular-investimento') && method === 'POST') {
    const result = simulateInvestment(body);

    console.log('✅ Simulação retornada');

    return of(new HttpResponse({ status: 200, body: result })).pipe(
      delay(DELAY_MS)
    );
  }

  // ============ NÃO MOCKADO ============
  console.log('⚪ Rota não interceptada, passando adiante...');
  return next(req);
};
