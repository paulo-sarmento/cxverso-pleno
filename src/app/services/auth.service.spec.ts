import { of } from 'rxjs';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let authService: AuthService;
  const mockHttpService: any = {
    login: jest.fn(),
  };

  const mockStorage: any = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  };

  beforeEach(() => {
    mockHttpService.login.mockReset();
    mockStorage.getItem.mockReset();
    mockStorage.setItem.mockReset();
    mockStorage.removeItem.mockReset();
  });

  it('deve carregar usuário do storage no construtor', () => {
    const user = { clienteId: 5, email: 'a@b.com', token: 't' };
    mockStorage.getItem.mockReturnValue(user);
    authService = new AuthService(mockHttpService, mockStorage);

    expect(authService.getCurrentUser()).toEqual(user);
    expect(authService.isAuthenticated()).toBe(true);
  });

  it('login deve salvar usuário e atualizar estado', (done) => {
    mockStorage.getItem.mockReturnValue(null);
    const response = { token: 'tt', clienteId: 10 };
    mockHttpService.login.mockReturnValue(of(response));

    authService = new AuthService(mockHttpService, mockStorage);

    authService.login('u@u.com', 'senha').subscribe(() => {
      expect(mockHttpService.login).toHaveBeenCalledWith('u@u.com', 'senha');
      expect(mockStorage.setItem).toHaveBeenCalled();
      expect(authService.isAuthenticated()).toBe(true);
      const current = authService.getCurrentUser();
      expect(current?.clienteId).toBe(10);
      done();
    });
  });

  it('logout deve remover usuário e limpar estado', () => {
    mockStorage.getItem.mockReturnValue({ clienteId: 1 } as any);
    authService = new AuthService(mockHttpService, mockStorage);

    authService.logout();

    expect(mockStorage.removeItem).toHaveBeenCalledWith('user');
    expect(authService.isAuthenticated()).toBe(false);
  });
});
