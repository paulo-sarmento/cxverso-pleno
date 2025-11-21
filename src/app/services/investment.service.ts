import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import {
  Investment,
  Product,
  SimulationRequest,
  SimulationResponse,
} from '../models';
import { HttpService } from './http.service';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root',
})
export class InvestmentService {
  constructor(
    private httpService: HttpService,
    private storage: StorageService
  ) {}

  getInvestments(clienteId: number): Observable<Investment[]> {
    // Tenta buscar do cache primeiro
    const cached = this.storage.getItem<Investment[]>(
      `investments_${clienteId}`
    );

    if (cached) {
      return new Observable((observer) => {
        observer.next(cached);
        observer.complete();
      });
    }

    return this.httpService.getInvestments(clienteId).pipe(
      tap((investments) => {
        console.log('Investimentos recebidos da API:', investments);
        this.storage.setItem(`investments_${clienteId}`, investments);
      })
    );
  }

  getRecommendedProducts(perfil: string): Observable<Product[]> {
    // Tenta buscar do cache primeiro
    const cached = this.storage.getItem<Product[]>(`products_${perfil}`);

    if (cached) {
      return new Observable((observer) => {
        observer.next(cached);
        observer.complete();
      });
    }

    return this.httpService.getRecommendedProducts(perfil).pipe(
      tap((products) => {
        console.log('Produtos recebidos da API:', products);
        this.storage.setItem(`products_${perfil}`, products);
      })
    );
  }

  simulateInvestment(
    request: SimulationRequest
  ): Observable<SimulationResponse> {
    return this.httpService.simulateInvestment(request).pipe(
      tap((response) => {
        // Salva histórico de simulações
        const simulations = this.getSimulationHistory();
        simulations.push({
          ...request,
          ...response,
          timestamp: new Date().toISOString(),
        });
        // Mantém apenas as últimas 10 simulações
        if (simulations.length > 10) {
          simulations.shift();
        }
        this.storage.setItem('simulation_history', simulations);
        console.log('Simulação salva no histórico');
      })
    );
  }

  getSimulationHistory(): any[] {
    return this.storage.getItem<any[]>('simulation_history') || [];
  }

  clearSimulationHistory(): void {
    this.storage.removeItem('simulation_history');
  }

  getTotalInvested(investments: Investment[]): number {
    return investments.reduce((sum, inv) => sum + inv.valor, 0);
  }

  getAverageReturn(investments: Investment[]): number {
    if (investments.length === 0) return 0;
    const totalReturn = investments.reduce(
      (sum, inv) => sum + inv.rentabilidade,
      0
    );
    return totalReturn / investments.length;
  }

  getInvestmentsByType(investments: Investment[]): { [key: string]: number } {
    return investments.reduce((acc, inv) => {
      acc[inv.tipo] = (acc[inv.tipo] || 0) + inv.valor;
      return acc;
    }, {} as { [key: string]: number });
  }

  getRiskColor(risco: string): string {
    const colors: { [key: string]: string } = {
      Baixo: '#4CAF50',
      Médio: '#FF9800',
      Alto: '#F44336',
    };
    return colors[risco] || '#757575';
  }
}
