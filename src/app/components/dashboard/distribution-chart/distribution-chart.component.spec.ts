import { DistributionChartComponent } from './distribution-chart.component';

describe('DistributionChartComponent', () => {
  let component: DistributionChartComponent;
  const mockInvestmentService: any = { getInvestmentsByType: jest.fn() };

  beforeEach(() => {
    component = new DistributionChartComponent(mockInvestmentService);
  });

  it('getSummary retorna vazio quando sem investimentos', () => {
    component.investments = [];
    expect(component.getSummary()).toEqual([]);
  });

  it('createChart e getSummary com investimentos', () => {
    const investments = [
      { tipo: 'CDB', valor: 100 } as any,
      { tipo: 'LCI', valor: 200 } as any,
    ];

    mockInvestmentService.getInvestmentsByType.mockReturnValue({
      CDB: 100,
      LCI: 200,
    });
    component.investments = investments;

    // mock canvas
    const mockCtx = {};
    const mockCanvas: any = { getContext: () => mockCtx };
    (component as any).chartCanvas = { nativeElement: mockCanvas };

    // mock global Chart
    // @ts-ignore
    global.Chart = jest.fn().mockImplementation(() => ({ destroy: jest.fn() }));

    // chamar ngAfterViewInit para criar gráfico
    component.ngAfterViewInit();

    const summary = component.getSummary();
    expect(summary.length).toBe(2);
    expect(summary[0].valor).toBe(100);
  });
});
