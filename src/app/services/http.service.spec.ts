import { of } from 'rxjs';
import { HttpService } from './http.service';

describe('HttpService', () => {
  let service: HttpService;
  const httpClientMock: any = {
    post: jest.fn(),
    get: jest.fn(),
  };

  beforeEach(() => {
    httpClientMock.post.mockReset();
    httpClientMock.get.mockReset();
    service = new HttpService(httpClientMock);
  });

  it('login deve chamar HttpClient.post com /login', () => {
    httpClientMock.post.mockReturnValue(of({}));
    service.login('e', 's').subscribe();
    expect(httpClientMock.post).toHaveBeenCalledWith('/login', {
      email: 'e',
      senha: 's',
    });
  });

  it('getRiskProfile deve chamar HttpClient.get com perfil-risco', () => {
    httpClientMock.get.mockReturnValue(of({}));
    service.getRiskProfile(123).subscribe();
    expect(httpClientMock.get).toHaveBeenCalledWith('/perfil-risco/123');
  });

  it('getInvestments deve chamar HttpClient.get com investimentos', () => {
    httpClientMock.get.mockReturnValue(of([]));
    service.getInvestments(7).subscribe();
    expect(httpClientMock.get).toHaveBeenCalledWith('/investimentos/7');
  });

  it('getRecommendedProducts deve chamar HttpClient.get com produtos-recomendados', () => {
    httpClientMock.get.mockReturnValue(of([]));
    service.getRecommendedProducts('Moderado').subscribe();
    expect(httpClientMock.get).toHaveBeenCalledWith(
      '/produtos-recomendados/Moderado'
    );
  });

  it('simulateInvestment deve chamar HttpClient.post com simular-investimento', () => {
    const req = { valor: 100, prazoMeses: 12, tipo: 'CDB' } as any;
    httpClientMock.post.mockReturnValue(of({}));
    service.simulateInvestment(req).subscribe();
    expect(httpClientMock.post).toHaveBeenCalledWith(
      '/simular-investimento',
      req
    );
  });
});
