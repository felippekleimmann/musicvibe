import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { proximaVersao, planoDoRepositorio } from './proxima-versao.mjs';

test('primeira baseline começa em 1.0.0', () => {
  assert.equal(proximaVersao(null, ['ci: adiciona CD']).versao, '1.0.0');
});
test('docs não publica outra release', () => {
  assert.deepEqual(proximaVersao('v1.0.0', ['docs: atualiza manual']),
    { versao: '1.0.0', release: false, tipo: 'none' });
});
test('fix/perf, feat e breaking respeitam a precedência SemVer', () => {
  assert.equal(proximaVersao('v1.2.3', ['fix(playback): valida progresso']).versao, '1.2.4');
  assert.equal(proximaVersao('v1.2.3', ['perf: otimiza catálogo']).versao, '1.2.4');
  assert.equal(proximaVersao('v1.2.3', ['feat(playlist): ordena faixas', 'fix: corrige erro']).versao, '1.3.0');
  assert.equal(proximaVersao('v1.2.3', ['feat!: altera contrato']).versao, '2.0.0');
  assert.equal(proximaVersao('v1.2.3', ['refactor: ajusta API\n\nBREAKING CHANGE: remove campo']).versao, '2.0.0');
});
test('rejeita uma tag que não seja SemVer estável', () => {
  assert.throws(() => proximaVersao('release-x', ['fix: corrige']), /Tag SemVer inválida/);
});
test('Git real: ignora tags fora da main e só considera commits depois da baseline', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'musicvibe-release-'));
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  try {
    git('init', '-b', 'main'); git('config', 'user.name', 'Teste'); git('config', 'user.email', 'teste@example.invalid');
    git('commit', '--allow-empty', '-m', 'ci: inicia CD'); git('tag', 'v1.0.0');
    assert.equal(planoDoRepositorio(cwd).release, false);
    git('checkout', '-b', 'outra'); git('commit', '--allow-empty', '-m', 'feat!: outra linha'); git('tag', 'v9.0.0');
    git('checkout', 'main'); git('commit', '--allow-empty', '-m', 'fix(playback): recusa NaN');
    const plano = planoDoRepositorio(cwd);
    assert.equal(plano.anterior, 'v1.0.0'); assert.equal(plano.versao, '1.0.1');
    assert.equal(plano.mensagens.length, 1);
    assert.equal(plano.commit, git('rev-parse', 'HEAD'));
  } finally { rmSync(cwd, { recursive: true, force: true }); }
});
