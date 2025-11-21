import { ProductListComponent } from './product-list.component';

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  const mockInvestmentService: any = {
    getRiskColor: jest.fn().mockReturnValue('#000'),
  };

  beforeEach(() => {
    component = new ProductListComponent(mockInvestmentService);
  });

  it('getRiskColor deve delegar para investmentService', () => {
    expect(component.getRiskColor('Baixo')).toBe('#000');
    expect(mockInvestmentService.getRiskColor).toHaveBeenCalledWith('Baixo');
  });

  it('onSimulate emite evento', () => {
    const emitted: any[] = [];
    component.simulate.subscribe((p) => emitted.push(p));
    const prod = { id: 1 } as any;
    component.onSimulate(prod);
    expect(emitted.length).toBe(1);
    expect(emitted[0]).toBe(prod);
  });
});
