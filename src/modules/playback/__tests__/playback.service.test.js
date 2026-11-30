import { describe, it, expect } from 'vitest';
import { validatePlayback, validateProgress, isTrackFinished } from '../playback.service.js';
describe('Playback Service', () => { it('deve validar reprodução', () => expect(validatePlayback({userId:1,trackId:2})).toBe(true)); it('deve impedir progresso maior que duração', () => expect(() => validateProgress(130,120)).toThrow()); it('deve identificar faixa finalizada', () => expect(isTrackFinished(120,120)).toBe(true)); });

describe('Regressão: progresso deve representar segundos válidos', () => {
  it.each([NaN, Infinity, -Infinity, undefined, null, 'abc', '10'])(
    'deve recusar progresso não numérico ou não finito: %s', (progress) => {
      expect(() => validateProgress(progress, 120)).toThrow('Progresso inválido');
    }
  );

  it.each([0, 30, 120])('deve preservar progresso válido de %s segundos', (progress) => {
    expect(validateProgress(progress, 120)).toBe(true);
  });
});
