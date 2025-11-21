import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  RiskProfile,
  Investment,
  Product,
  SimulationRequest,
  SimulationResponse,
  LoginResponse,
} from '../models';

@Injectable({
  providedIn: 'root',
})
export class HttpService {
  private apiUrl = '';

  constructor(private http: HttpClient) {}

  // LOGIN
  login(email: string, senha: string): Observable<LoginResponse> {
    console.log('[HttpService] Enviando POST /login');
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, {
      email,
      senha,
    });
  }

  // PERFIL DE RISCO
  getRiskProfile(clienteId: number): Observable<RiskProfile> {
    console.log(`[HttpService] Enviando GET perfil-risco/${clienteId}`);
    return this.http.get<RiskProfile>(
      `${this.apiUrl}/perfil-risco/${clienteId}`
    );
  }

  // INVESTIMENTOS
  getInvestments(clienteId: number): Observable<Investment[]> {
    console.log(`[HttpService] Enviando GET investimentos/${clienteId}`);
    return this.http.get<Investment[]>(
      `${this.apiUrl}/investimentos/${clienteId}`
    );
  }

  // PRODUTOS RECOMENDADOS
  getRecommendedProducts(perfil: string): Observable<Product[]> {
    console.log(`[HttpService] Enviando GET produtos-recomendados/${perfil}`);
    return this.http.get<Product[]>(
      `${this.apiUrl}/produtos-recomendados/${perfil}`
    );
  }

  // SIMULAÇÃO DE INVESTIMENTO
  simulateInvestment(
    request: SimulationRequest
  ): Observable<SimulationResponse> {
    console.log('[HttpService] Enviando POST simular-investimento', request);
    return this.http.post<SimulationResponse>(
      `${this.apiUrl}/simular-investimento`,
      request
    );
  }
}
