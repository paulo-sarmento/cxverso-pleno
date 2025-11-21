import { StorageService } from './storage.service';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    // limpar localStorage antes de cada teste
    localStorage.clear();
    service = new StorageService();
  });

  it('deve salvar e recuperar item do localStorage com prefixo', () => {
    service.setItem('teste', { a: 1 });
    const got = service.getItem('teste');
    expect(got).toEqual({ a: 1 });
  });

  it('deve remover item', () => {
    service.setItem('x', 123);
    service.removeItem('x');
    expect(service.getItem('x')).toBeNull();
  });

  it('clear deve remover apenas chaves com prefixo', () => {
    localStorage.setItem('outra', 'v');
    service.setItem('a', 1);
    service.setItem('b', 2);
    service.clear();
    expect(service.getItem('a')).toBeNull();
    expect(localStorage.getItem('outra')).toBe('v');
  });
});
