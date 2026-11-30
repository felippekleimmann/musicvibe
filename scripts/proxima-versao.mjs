import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function proximaVersao(tag, mensagens) {
  const pesos = { none: 0, patch: 1, minor: 2, major: 3 };
  let tipo = 'none';
  for (const mensagem of mensagens) {
    const titulo = mensagem.split('\n')[0];
    const candidato = /^\w+(?:\([^)]*\))?!:/.test(titulo) || /^BREAKING[ -]CHANGE:/m.test(mensagem)
      ? 'major' : /^feat(?:\([^)]*\))?:/.test(titulo)
        ? 'minor' : /^(?:fix|perf)(?:\([^)]*\))?:/.test(titulo) ? 'patch' : 'none';
    if (pesos[candidato] > pesos[tipo]) tipo = candidato;
  }
  if (!tag) return { versao: '1.0.0', release: true, tipo: 'initial' };
  if (!/^v\d+\.\d+\.\d+$/.test(tag)) throw new Error('Tag SemVer inválida');
  let [major, minor, patch] = tag.slice(1).split('.').map(Number);
  if (tipo === 'major') { major++; minor = 0; patch = 0; }
  if (tipo === 'minor') { minor++; patch = 0; }
  if (tipo === 'patch') patch++;
  return { versao: `${major}.${minor}.${patch}`, release: tipo !== 'none', tipo };
}

export function planoDoRepositorio(cwd = process.cwd()) {
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  const tag = git('tag', '--merged', 'HEAD', '--sort=-v:refname')
    .split('\n').find(t => /^v\d+\.\d+\.\d+$/.test(t)) || null;
  const mensagens = git('log', '--format=%B%x00', tag ? `${tag}..HEAD` : 'HEAD')
    .split('\0').map(m => m.trim()).filter(Boolean);
  return { ...proximaVersao(tag, mensagens), anterior: tag, commit: git('rev-parse', 'HEAD'), mensagens };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const plano = planoDoRepositorio();
  mkdirSync('dist', { recursive: true });
  writeFileSync('dist/plano-release.json', JSON.stringify(plano, null, 2) + '\n');
  writeFileSync('dist/notas-release.md', `# MusicVibe v${plano.versao}\n\n` +
    `Baseline do commit ${plano.commit}. Produção no modelo acadêmico: pacote-fonte em Release do GitHub.\n\n` +
    plano.mensagens.map(m => `- ${m.split('\n')[0]}`).join('\n') + '\n');
  for (const [chave, valor] of Object.entries({ versao: plano.versao, release: String(plano.release), commit: plano.commit })) {
    console.log(`${chave}=${valor}`);
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${chave}=${valor}\n`);
  }
}
