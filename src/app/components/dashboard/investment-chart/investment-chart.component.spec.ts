import { InvestmentChartComponent } from './investment-chart.component';

describe('InvestmentChartComponent', () => {
  let component: InvestmentChartComponent;

  beforeEach(() => {
    component = new InvestmentChartComponent();
  });

  it('getTotalInvested e getAverageReturn com lista vazia', () => {
    component.investments = [];
    expect(component.getTotalInvested()).toBe(0);
    expect(component.getAverageReturn()).toBe('0.00');
  });

  it('createChart com investimentos', () => {
    component.investments = [
      { data: '2024-01-01', valor: 100, rentabilidade: 0.1 } as any,
      { data: '2024-02-01', valor: 200, rentabilidade: 0.2 } as any,
    ];

    const mockCtx = {};
    const mockCanvas: any = { getContext: () => mockCtx };
    // @ts-ignore
    component.chartCanvas = { nativeElement: mockCanvas };

    // mock Chart global
    // @ts-ignore
    global.Chart = jest.fn().mockImplementation(() => ({ destroy: jest.fn() }));

    component.ngAfterViewInit();

    expect(component.getTotalInvested()).toBe(300);
    expect(component.getAverageReturn()).toBeDefined();
  });
});
