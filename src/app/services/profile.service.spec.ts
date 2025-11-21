import { of } from 'rxjs';
import { ProfileService } from './profile.service';

describe('ProfileService', () => {
  let service: ProfileService;
  const mockHttp: any = { getRiskProfile: jest.fn() };
  const mockStorage: any = { getItem: jest.fn(), setItem: jest.fn() };

  beforeEach(() => {
    mockHttp.getRiskProfile.mockReset();
    mockStorage.getItem.mockReset();
    mockStorage.setItem.mockReset();
    service = new ProfileService(mockHttp, mockStorage);
  });

  it('getProfileColor/getProfileIcon/getProfileDescription retornam valores esperados', () => {
    expect(service.getProfileColor('Conservador')).toBe('#4CAF50');
    expect(service.getProfileIcon('Moderado')).toBe('balance');
    expect(service.getProfileDescription('Agressivo')).toContain(
      'tolerância a riscos'
    );
    expect(service.getProfileColor('X')).toBe('#757575');
  });

  it('getRiskProfile deve usar cache quando disponível', (done) => {
    const cached = { clienteId: 1, perfil: 'Conservador' } as any;
    mockStorage.getItem.mockReturnValue(cached);

    service.getRiskProfile(1).subscribe((res) => {
      expect(res).toEqual(cached);
      expect(mockHttp.getRiskProfile).not.toHaveBeenCalled();
      done();
    });
  });
});
