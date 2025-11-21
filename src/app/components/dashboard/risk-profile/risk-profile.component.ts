import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RiskProfile } from '../../../models';
import { ProfileService } from '../../../services/profile.service';

@Component({
  selector: 'app-risk-profile',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatProgressBarModule],
  templateUrl: './risk-profile.component.html',
  styleUrls: ['./risk-profile.component.css'],
})
export class RiskProfileComponent {
  @Input() profile: RiskProfile | null = null;

  constructor(private profileService: ProfileService) {}

  getProfileColor(): string {
    return this.profile
      ? this.profileService.getProfileColor(this.profile.perfil)
      : '#757575';
  }

  getProfileIcon(): string {
    return this.profile
      ? this.profileService.getProfileIcon(this.profile.perfil)
      : 'person';
  }

  getProgressColor(): 'primary' | 'accent' | 'warn' {
    if (!this.profile) return 'primary';
    if (this.profile.pontuacao < 40) return 'primary';
    if (this.profile.pontuacao < 70) return 'accent';
    return 'warn';
  }

  getCharacteristics(): Array<{ icon: string; text: string }> {
    if (!this.profile) return [];

    const characteristics: {
      [key: string]: Array<{ icon: string; text: string }>;
    } = {
      Conservador: [
        { icon: 'security', text: 'Foco em preservação de capital' },
        { icon: 'trending_flat', text: 'Baixa tolerância a volatilidade' },
        { icon: 'verified', text: 'Produtos de renda fixa' },
      ],
      Moderado: [
        { icon: 'balance', text: 'Equilíbrio entre risco e retorno' },
        { icon: 'show_chart', text: 'Aceita volatilidade moderada' },
        { icon: 'playlist_add_check', text: 'Diversificação de ativos' },
      ],
      Agressivo: [
        { icon: 'rocket_launch', text: 'Busca máxima rentabilidade' },
        { icon: 'trending_up', text: 'Alta tolerância a riscos' },
        { icon: 'psychology', text: 'Investimentos em renda variável' },
      ],
    };

    return characteristics[this.profile.perfil] || [];
  }
}
