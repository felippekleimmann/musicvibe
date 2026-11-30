# Plano de Gerência de Configuração de Software — MusicVibe

| Controle do documento | Valor |
|---|---|
| Identificador | IC-DOC-PGCS-001 |
| Versão | 1.4 |
| Data | 30/11/2026 |
| Responsável | Felippe Kleimmann — @felippekleimmann |
| Repositório oficial | https://github.com/felippekleimmann/musicvibe |
| Atividade | Continuidade N3-P2 — baselines e rollback |
| Prazo da atividade | 16/11/2026 às 22:30, horário de Brasília |

## 1. Objetivo e escopo

Controlar a identificação, alteração, revisão e rastreabilidade dos itens de
configuração do MusicVibe, aplicação Node.js/Express com EJS, Sequelize, MySQL
e testes Vitest. O plano abrange código, testes, dependências, documentação,
modelos de colaboração e configurações do GitHub.

Este documento é um item de configuração versionado no próprio repositório.
Suas alterações seguem o mesmo fluxo de branch, Pull Request (PR) e revisão
aplicado ao código. A versão inicial é publicada durante a preparação do
repositório, antes da ativação da proteção, conforme a Aula 1.

Referência: [Aula 1 — Preparar o repositório do seu projeto](https://github.com/lzcamargo/ongconecta/blob/main/docs/aulas/aula-1-repositorio.md).

## 2. Papéis e responsabilidades

| Papel | Responsável | Responsabilidade |
|---|---|---|
| Desenvolvedor líder e gestor de configuração | @felippekleimmann | Manter este plano, permissões, proteção da main, ambientes e histórico |
| Autor da mudança | Desenvolvedor da branch | Descrever a alteração, seus riscos e sua validação no PR |
| Par de revisão | @maccedofilho; convite aceito e acesso de escrita confirmado | Revisar PRs e aprovar ou solicitar ajustes |
| Aprovador de produção | @felippekleimmann | Autorizar execuções que utilizem o environment production |

O par precisa ser outra pessoa: o GitHub não permite ao autor aprovar o
próprio PR. O par definido é @maccedofilho, com convite aceito e permissão
efetiva Write confirmada pela API do GitHub em 09/11/2026. O par aprovou o
[PR #2](https://github.com/felippekleimmann/musicvibe/pull/2) às 19:33:53 e o
integrou na main às 19:34:22, horário de Brasília, no mesmo dia. O requisito de
par com acesso de escrita está atendido.

## 3. Ferramentas, ambientes e branches

### 3.1 Ferramentas

Git mantém o histórico; GitHub hospeda o repositório público, PRs, Issues,
permissões e environments. GitHub Actions executa o workflow
`.github/workflows/ci.yml`. O arquivo `package-lock.json` fixa a resolução de
dependências para instalação com `npm ci`.

### 3.2 Ambientes

| Ambiente | Uso e política |
|---|---|
| Local | Desenvolvimento e testes; valores de conexão em `.env` não versionado |
| staging | Environment GitHub de homologação; permite somente branches protegidas |
| production | Environment GitHub com @felippekleimmann como revisor obrigatório; permite somente branches protegidas |

Em `production`, a opção de impedir autoaprovação de deployment fica desativada,
como determina a Aula 1, para o líder poder autorizar uma execução iniciada por
ele. O bypass de proteção do environment por administradores fica desativado.
Isso não permite aprovar o próprio PR: revisão de código e aprovação de
deployment são controles distintos.

A produção do MusicVibe segue o modelo acadêmico da Aula 3: uma Release do
GitHub com o pacote-fonte do app Express, sem afirmar hospedagem da aplicação
nem disponibilidade de um serviço MySQL. O CD gera o pacote uma única vez,
verifica seu SHA-256 em staging e promove os mesmos bytes em production,
após aprovação do revisor configurado. A execução e a Release identificam o
commit e o PR de origem.

### 3.3 Branching e integração

- `main`: linha principal estável; nenhuma alteração por push direto, inclusive do administrador.
- `feature/<issue>-<descricao>`: funcionalidades.
- `fix/<issue>-<descricao>`: correções.
- `docs/<descricao>` e `chore/<descricao>`: documentação e manutenção.
- PR obrigatório para `main`, com pelo menos uma aprovação de outra pessoa.
- Novos commits invalidam aprovações anteriores; o revisor deve conferir novamente.
- Histórico linear, sem force push e sem exclusão da branch protegida.
- Apenas squash merge; mensagem formada pelo título e descrição do PR.
- Exclusão automática das branches após merge.
- Títulos seguem Conventional Commits: `feat:`, `fix:`, `docs:`, `test:` ou `chore:`.

O workflow de CI executa em pushes e PRs para `main`. O check `Testes e Cobertura`
deve ser obrigatório na proteção da main, junto à aprovação real de outra pessoa.
O CD também executa testes antes de preparar uma baseline, e só publica depois
de staging e da aprovação do environment production.

## 4. Identificação dos itens de configuração

### 4.1 Inventário

| Identificador | Caminho / item | Controle |
|---|---|---|
| IC-SRC-001 | `src/` | Código, modelos, rotas, páginas e recursos versionados |
| IC-TST-001 | `test/`, `src/modules/**/__tests__/`, `vitest.config.js` | Testes e configuração de cobertura |
| IC-DEP-001 | `package.json`, `package-lock.json` | Dependências e scripts de execução reproduzíveis |
| IC-CFG-001 | `.gitignore`, `.gitattributes`, `.env.example` | Exclusões, finais LF e exemplo de configuração |
| IC-CI-001 | `.github/workflows/ci.yml` | Pipeline de testes e cobertura |
| IC-CD-001 | `.github/workflows/cd.yml`, `scripts/proxima-versao.mjs`, `scripts/empacotar.sh` | SemVer, empacotamento único e promoção com gate |
| IC-RBK-001 | `.github/workflows/rollback.yml` | Recuperação do pacote original de uma Release |
| IC-TST-CD-001 | `scripts/check-release.mjs` | Testes de SemVer e rastreabilidade em histórico Git real |
| IC-COL-001 | `.github/CODEOWNERS`, templates de PR e Issues | Responsabilidades e solicitação de mudanças |
| IC-DOC-PGCS-001 | `docs/PLANO_GCS.md` | Este plano |
| IC-DOC-001 | `README.md`, relatórios e apresentações existentes | Instruções e documentação do projeto |
| IC-EVD-001 | `docs/evidencias/` | Evidências reais da execução e verificação |
| IC-GH-001 | Settings do GitHub | Proteção, merges, colaboradores e environments; registrados em evidências |

`.env`, `node_modules/` e `coverage/` ficam fora do controle de versão. O exemplo
de ambiente contém apenas valores locais ilustrativos e campos para preencher;
credenciais reais devem permanecer fora do repositório. Não publicar tokens,
senhas de serviços ou dados pessoais em Issues, logs ou evidências.

### 4.2 Solicitação de mudança

Registrar funcionalidades e defeitos em Issues usando os modelos do repositório.
Cada PR informa contexto, decisão, modo de verificar e Issue associada, quando
aplicável. Mudanças em autenticação, permissões, esquema do banco ou dados de
usuários exigem descrição de impacto e recuperação; o líder e o par devem
examinar esses riscos na revisão.

## 5. Controle de mudanças e verificação

1. Atualizar a cópia local da `main` e criar uma branch de trabalho.
2. Implementar a mudança e atualizar documentação e testes quando aplicável.
3. Executar `npm ci` e `npm run test:coverage` para mudanças que afetem código ou pipeline.
4. Fazer commit, enviar a branch e abrir PR para `main` com o template.
5. O par com acesso de escrita revisa o diff, a validação e os riscos.
6. Após aprovação e análise do CI, integrar por squash e excluir a branch.
7. Atualizar evidências quando a mudança alterar controles da entrega.

A verificação da proteção usa uma tentativa real de enviar um commit vazio
diretamente para `main`. Registrar comando, saída, código de retorno e SHA da
branch antes e depois. A evidência só atesta recusa se o servidor rejeitar o
push e a `main` permanecer no mesmo SHA. Não desativar a proteção para esse teste.

## 6. Baselines, liberação e recuperação

A primeira Release começa em `v1.0.0`. Depois, os commits desde a última tag
SemVer alcançável determinam o incremento: breaking change gera MAJOR; feat,
MINOR; fix/perf, PATCH. Mudanças só de docs/ci/chore não geram outra Release
quando já existe uma baseline. O CD roda em push na main (exceto alterações
exclusivamente documentais) ou por acionamento manual.

O pacote-fonte contém `VERSAO` e `COMMIT`. A Release recebe o ZIP original,
`SHA256SUMS` e `manifesto.json`, com versão, commit, hash, PRs e execução do CD.
Produção exige o gate do environment production. O resumo e o histórico da
execução preservam a autorização; configurar um revisor não é prova de aprovação.

O workflow Rollback recebe uma tag estável, baixa os arquivos da Release,
confere o SHA-256 e os metadados e marca essa Release como Latest. Não recompila,
não recria a tag e não altera o histórico da main. CD e rollback compartilham
uma fila para impedir promoções concorrentes. Ao terminar uma simulação,
restaurar a Release mais recente pelo mesmo workflow e registrar ambos os runs.

Uma falha real também exige Issue de incidente e correção/revert por nova branch,
testes, PR e aprovação do par. `git revert` acrescenta um commit que desfaz código;
rollback apenas recupera a baseline oficial. Nenhuma ação no Git substitui backup
do banco ou executa restauração de dados, fora do escopo deste pacote acadêmico.

## 7. Auditoria e critérios de aceite

O líder confere o repositório sem autenticação e registra as configurações
pela API ou interface do GitHub. As evidências devem distinguir configuração
aplicada, teste realizado e pendência humana.

| Critério N2-P2 | Evidência esperada |
|---|---|
| Organização e plano publicado | README, inventário e este arquivo acessíveis na main |
| Acesso ao repositório | Repositório público acessível sem autenticação |
| Recusa de push direto | Registro real em `docs/evidencias/` |
| Par com escrita | Permissão `push`/Write confirmada após o aceite; convite pendente não basta |
| staging e production | Configuração dos dois environments e revisão obrigatória por @felippekleimmann |

### Situação da execução em 09/11/2026

Os cinco critérios da N2-P2 foram verificados: plano publicado e organização,
repositório público, recusa real de push na main, par com escrita e os dois
environments com o líder como revisor obrigatório de production.
A comprovação está no [índice de evidências](evidencias/README.md), com
[configurações atuais](evidencias/verificacao-github.json),
[acesso e revisão do par](evidencias/par-revisao.json) e
[recusa de push](evidencias/recusa-push-main.txt).

## 8. Histórico do plano

| Versão | Data | Alteração |
|---|---|---|
| 1.0 | 09/11/2026 | Plano inicial adaptado ao MusicVibe para N2-P2 / Aula 1 |
| 1.1 | 09/11/2026 | Cancela convite à conta informada incorretamente; par continua a definir |
| 1.2 | 09/11/2026 | Define @maccedofilho como par; convite Write enviado e aceite pendente |
| 1.3 | 09/11/2026 | Confirma aceite, escrita, aprovação e integração do PR #2; atualiza a conferência dos cinco critérios |

| 1.4 | 30/11/2026 | Implementa CD por pacote-fonte, SemVer, gate em production, manifesto/SHA-256 e rollback sem recompilar; mantém a revisão do par |
