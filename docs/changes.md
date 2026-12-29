---
type: reference
source: "git; inspeção dos arquivos; comandos registrados abaixo"
evidence: "Histórico distingue resultados de execuções atuais e fatos herdados."
last_verified: 2026-12-28
invalidate_when: "Novas alterações ou verificações tornarem o estado abaixo incompleto."
---

# Histórico

## 2026-12-28 — Gerador local de QR Code

- Adicionada a rota `/qr-code`, acessível pelo conversor, com entrada de texto/link, prévia e downloads PNG, SVG e STL. O STL extruda os módulos escuros sobre uma placa plana com dimensões configuráveis, reutilizando o worker e exportador existentes.
- Autorizada pelo usuário a dependência `qrcode`; `qrcode` e `@types/qrcode` foram instaladas e registradas no manifesto/lockfile. A primeira tentativa npm falhou por DNS sem acesso à rede; nova tentativa autorizada concluiu. O npm reportou 4 vulnerabilidades no conjunto instalado (3 moderadas e 1 crítica); não foi executada auditoria detalhada nem aplicado fix automático.
- Regressões: 2 novos testes Vitest para a matriz e serialização SVG; smoke E2E ampliado para baixar os três formatos e conferir ausência de uploads.
- `npm run typecheck`: executado; sem erros.
- `npm test`: 14 testes passaram. A primeira execução encontrou uma expectativa booleana onde a biblioteca retorna `0 | 1`; a expectativa foi corrigida e a suíte foi executada novamente com sucesso.
- `npm run build`: executado com sucesso; rotas `/` e `/qr-code` geradas.
- `npm run test:e2e`: executado com sucesso; incluiu `qr-png-svg-stl`, sem erros de página e sem requisições de upload.
- `npm run memory:check-docs`: executado com sucesso, 10 arquivos conferidos.
- `npm run memory:sync`: falhou com `EPERM` ao abrir `Z:\Obsidian\image to stl\Produto.md`; nada foi sobrescrito. `npm run memory:check` confirmou pendências em `Produto.md`, `Arquitetura.md`, `Qualidade.md`, `Memoria duravel.md` e `Historico.md`. A sincronização do vault fica pendente por acesso ao destino.
- Não houve commit ou deploy.

## 2026-12-28 — Governança e memória Obsidian

- Base inicial: commit `2d44d87`, branch `main`, árvore limpa antes desta tarefa. O repositório já apontava para o GitHub informado.
- Analisada a base local de agentes; escolhidos templates de governança, produto, arquitetura, qualidade e handoff, mais as skills Markdown/Canvas.
- Documentada a arquitetura existente e adotada manutenção por `AGENTS.md` com fontes versionadas, validade das memórias e sincronização explícita para vault dedicado.
- Preparado mapa Canvas com fronteiras Next.js/navegador, worker, d3-contour, Manifold, prévia e exportações.
- Nenhuma alteração funcional no conversor, instalação de pacote, commit/push ou deploy faz parte desta tarefa.
- `Obsidian help`: CLI encontrado, mas retornou que não localizou o aplicativo em execução. Renderização na UI não validada; criação e validação serão feitas em disco.
- `npm run test:memory`: 8 testes passaram; criação/read-back, conversão de links, atualização de notas, preservação de arquivos pessoais e configurações, modo de conferência sem escrita, conflito manual, caminhos e documentos inválidos.
- `npm run memory:check-docs`: 10 arquivos conferidos; metadados, links internos e referências do Canvas válidos.
- `npm run typecheck`: executado com saída 0, sem erros de tipos.
- `node --check` nos dois scripts novos e `git diff --check`: executados com saída 0.
- `npm run memory:sync`: vault dedicado criado com 9 notas e 1 Canvas; notas relidas após escrita. `npm run memory:check`: nenhuma divergência na conferência inicial.
- Build Next.js, testes geométricos, E2E e auditoria de dependências não reexecutados nesta tarefa, pois não houve mudança no runtime nem em dependências. Não apresentar os resultados antigos como execução atual.
- Obsidian: arquivos estruturais validados em disco; visualização e registro do vault no seletor do aplicativo não conferidos, pois o aplicativo não estava em execução.

## Estado anterior preservado

O commit `2d44d87` contém o aplicativo Next.js e as correções de isolamento de buffers e recuperação WASM. O histórico da conversa registra deploy e checks anteriores, mas eles não foram reexecutados nesta tarefa documental nem comprovam o deploy ativo em dezembro.

## Próximas entradas

Em cada atualização, acrescente data, pedido, arquivos ou contratos relevantes, comandos executados e resultado, limitações e sincronização da memória. Nunca registrar tokens, imagens de usuários, logs completos ou raciocínio privado.
