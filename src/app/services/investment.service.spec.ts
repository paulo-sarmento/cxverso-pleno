import { of } from 'rxjs';
import { InvestmentService } from './investment.service';

describe('InvestmentService', () => {
  let service: InvestmentService;
  const mockHttp: any = {
    getInvestments: jest.fn(),
    getRecommendedProducts: jest.fn(),
    simulateInvestment: jest.fn(),
  };

  const mockStorage: any = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  };

  beforeEach(() => {
    mockHttp.getInvestments.mockReset();
    mockHttp.getRecommendedProducts.mockReset();
    mockHttp.simulateInvestment.mockReset();
    mockStorage.getItem.mockReset();
    mockStorage.setItem.mockReset();
    mockStorage.removeItem.mockReset();
    service = new InvestmentService(mockHttp, mockStorage);
  });

  it('getInvestments deve retornar do cache quando presente', (done) => {
    const cached = [{ id: 1, tipo: 'CDB', valor: 100 } as any];
    mockStorage.getItem.mockReturnValue(cached);

    service.getInvestments(1).subscribe((res) => {
      expect(res).toEqual(cached);
      expect(mockHttp.getInvestments).not.toHaveBeenCalled();
      done();
    });
  });

  it('getRecommendedProducts deve usar http quando não há cache', (done) => {
    mockStorage.getItem.mockReturnValue(null);
    const products = [{ id: 1 } as any];
    mockHttp.getRecommendedProducts.mockReturnValue(of(products));

    service.getRecommendedProducts('Moderado').subscribe((res) => {
      expect(mockHttp.getRecommendedProducts).toHaveBeenCalledWith('Moderado');
      expect(mockStorage.setItem).toHaveBeenCalled();
      expect(res).toEqual(products);
      done();
    });
  });

  it('getRecommendedProducts deve retornar do cache quando presente', (done) => {
    const cached = [{ id: 2 } as any];
    mockStorage.getItem.mockImplementation((key: string) =>
      key === 'products_Moderado' ? cached : null
    );
    service.getRecommendedProducts('Moderado').subscribe((res) => {
      expect(res).toEqual(cached);
      expect(mockHttp.getRecommendedProducts).not.toHaveBeenCalled();
      done();
    });
  });

  it('simulateInvestment mantém apenas últimas 10 simulações', (done) => {
    // prepara histórico com 10 entradas (push => 11, shift => 10)
    const history = Array.from({ length: 10 }, (_, i) => ({ id: i }));
    mockStorage.getItem.mockImplementation((key: string) =>
      key === 'simulation_history' ? history.slice() : null
    );
    const simResponse = { valorFinal: 200 } as any;
    mockHttp.simulateInvestment.mockReturnValue(of(simResponse));

    service.simulateInvestment({ valor: 50 } as any).subscribe(() => {
      // deve salvar com no máximo 10 entradas
      expect(mockStorage.setItem).toHaveBeenCalledWith(
        'simulation_history',
        expect.any(Array)
      );
      const saved = (mockStorage.setItem as jest.Mock).mock.calls[0][1];
      expect(saved.length).toBeLessThanOrEqual(10);
      done();
    });
  });

  it('getAverageReturn retorna 0 quando não há investimentos', () => {
    expect(service.getAverageReturn([])).toBe(0);
    expect(service.getRiskColor('Desconhecido')).toBe('#757575');
  });

  it('simulateInvestment salva histórico', (done) => {
    mockStorage.getItem.mockReturnValue([]);
    const simResponse = { valorFinal: 200 } as any;
    mockHttp.simulateInvestment.mockReturnValue(of(simResponse));

    service.simulateInvestment({ valor: 100 } as any).subscribe(() => {
      expect(mockStorage.setItem).toHaveBeenCalledWith(
        'simulation_history',
        expect.any(Array)
      );
      done();
    });
  });

  it('getTotalInvested e getAverageReturn e getInvestmentsByType funcionam', () => {
    const investments = [
      { valor: 100, rentabilidade: 0.1, tipo: 'A' } as any,
      { valor: 200, rentabilidade: 0.2, tipo: 'B' } as any,
    ];

    expect(service.getTotalInvested(investments)).toBe(300);
    expect(service.getAverageReturn(investments)).toBeCloseTo(0.15);
    expect(service.getInvestmentsByType(investments)).toEqual({
      A: 100,
      B: 200,
    });
    expect(service.getRiskColor('Baixo')).toBe('#4CAF50');
  });

  it('getSimulationHistory e clearSimulationHistory', () => {
    mockStorage.getItem.mockReturnValue([{ a: 1 }]);
    expect(service.getSimulationHistory()).toEqual([{ a: 1 }]);
    service.clearSimulationHistory();
    expect(mockStorage.removeItem).toHaveBeenCalledWith('simulation_history');
  });
});
