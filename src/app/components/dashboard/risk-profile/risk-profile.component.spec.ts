import { RiskProfileComponent } from './risk-profile.component';

describe('RiskProfileComponent', () => {
  let component: RiskProfileComponent;
  const mockProfileService: any = {
    getProfileColor: jest.fn((p: string) =>
      p === 'Agressivo' ? '#f00' : '#0f0'
    ),
    getProfileIcon: jest.fn((p: string) =>
      p === 'Agressivo' ? 'rocket' : 'person'
    ),
  };

  beforeEach(() => {
    component = new RiskProfileComponent(mockProfileService);
  });

  it('getProfileColor / getProfileIcon retornam defaults quando profile vazio', () => {
    expect(component.getProfileColor()).toBe('#757575');
    expect(component.getProfileIcon()).toBe('person');
    expect(component.getProgressColor()).toBe('primary');
  });

  it('getCharacteristics retorna conjunto esperado para cada perfil', () => {
    component.profile = { perfil: 'Conservador', pontuacao: 30 } as any;
    expect(component.getCharacteristics().length).toBeGreaterThan(0);
    component.profile = { perfil: 'Moderado', pontuacao: 50 } as any;
    expect(component.getProgressColor()).toBe('accent');
    component.profile = { perfil: 'Agressivo', pontuacao: 90 } as any;
    expect(component.getProgressColor()).toBe('warn');
  });
});
