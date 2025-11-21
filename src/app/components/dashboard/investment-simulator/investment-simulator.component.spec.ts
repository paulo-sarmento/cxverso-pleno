import { FormBuilder } from '@angular/forms';
import { of } from 'rxjs';
import { InvestmentSimulatorComponent } from './investment-simulator.component';

describe('InvestmentSimulatorComponent', () => {
  let component: InvestmentSimulatorComponent;
  const mockInvestmentService: any = { simulateInvestment: jest.fn() };

  beforeEach(() => {
    jest.useFakeTimers();
    mockInvestmentService.simulateInvestment.mockReset();
    component = new InvestmentSimulatorComponent(
      new FormBuilder(),
      mockInvestmentService
    );
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('onSimulate deve chamar investmentService e setar resultado', () => {
    const fakeResult = {
      valorFinal: 11000,
      rentabilidade: 0.12,
      evolucaoMensal: [],
    } as any;

    // emitir resultado de forma assíncrona para manter `loading` true até avançarmos timers
    mockInvestmentService.simulateInvestment.mockImplementation(() => {
      return new (require('rxjs').Observable)((observer: any) => {
        setTimeout(() => {
          observer.next(fakeResult);
          observer.complete();
        }, 10);
      });
    });

    component.onSimulate();

    expect(component.loading).toBe(true);

    // avançar timers para emitir o resultado e executar o setTimeout interno
    jest.runAllTimers();

    expect(component.simulationResult).toEqual(fakeResult);
    expect(component.loading).toBe(false);
    expect(component.getProfit()).toBeCloseTo(
      fakeResult.valorFinal - component.simulatorForm.get('valor')?.value
    );
  });

  it('ngOnDestroy deve destruir chart se existir', () => {
    const mockChart: any = { destroy: jest.fn() };
    // @ts-ignore - set privado apenas para teste
    component['evolutionChart'] = mockChart;
    component.ngOnDestroy();
    expect(mockChart.destroy).toHaveBeenCalled();
  });
});
