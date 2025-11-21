export interface Investment {
  id: number;
  tipo: string;
  valor: number;
  rentabilidade: number;
  data: string;
}

export interface Product {
  id: number;
  nome: string;
  tipo: string;
  rentabilidade: number;
  risco: string;
}

export interface RiskProfile {
  clienteId: number;
  perfil: 'Conservador' | 'Moderado' | 'Agressivo';
  descricao: string;
  pontuacao: number;
}

export interface SimulationRequest {
  valor: number;
  prazoMeses: number;
  tipo: string;
}

export interface SimulationResponse {
  valorFinal: number;
  rentabilidade: number;
  detalhes: string;
  evolucaoMensal?: MonthlyEvolution[];
}

export interface MonthlyEvolution {
  mes: number;
  valor: number;
  rendimento: number;
}

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface LoginResponse {
  token: string;
  clienteId: number;
}

export interface User {
  clienteId: number;
  email: string;
  token: string;
}
