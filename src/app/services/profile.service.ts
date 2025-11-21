import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { RiskProfile } from '../models';
import { HttpService } from './http.service';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  constructor(
    private httpService: HttpService,
    private storage: StorageService
  ) {}

  getRiskProfile(clienteId: number): Observable<RiskProfile> {
    // Tenta buscar do cache primeiro
    const cached = this.storage.getItem<RiskProfile>(`profile_${clienteId}`);

    if (cached) {
      return new Observable((observer) => {
        observer.next(cached);
        observer.complete();
      });
    }

    return this.httpService.getRiskProfile(clienteId).pipe(
      tap((profile) => {
        console.log('Perfil recebido da API:', profile);
        this.storage.setItem(`profile_${clienteId}`, profile);
      })
    );
  }

  getProfileColor(perfil: string): string {
    const colors: { [key: string]: string } = {
      Conservador: '#4CAF50',
      Moderado: '#FF9800',
      Agressivo: '#F44336',
    };
    return colors[perfil] || '#757575';
  }

  getProfileIcon(perfil: string): string {
    const icons: { [key: string]: string } = {
      Conservador: 'shield',
      Moderado: 'balance',
      Agressivo: 'trending_up',
    };
    return icons[perfil] || 'person';
  }

  getProfileDescription(perfil: string): string {
    const descriptions: { [key: string]: string } = {
      Conservador:
        'Prioriza segurança e estabilidade, com menor tolerância a riscos e volatilidade.',
      Moderado:
        'Busca equilíbrio entre segurança e rentabilidade, aceitando riscos moderados.',
      Agressivo:
        'Busca máxima rentabilidade, com alta tolerância a riscos e volatilidade.',
    };
    return descriptions[perfil] || '';
  }
}
