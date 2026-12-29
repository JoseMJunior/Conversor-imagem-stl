---
type: reference
source: "git; inspeção dos arquivos; comandos registrados abaixo"
evidence: "Histórico distingue resultados de execuções atuais e fatos herdados."
last_verified: 2026-12-28
invalidate_when: "Novas alterações ou verificações tornarem o estado abaixo incompleto."
---

# Histórico

## 2026-12-28 — País/DDI em lista e formulário Pix simplificado

- Pedido: escolher DDI em uma lista e deixar de solicitar nome/cidade do recebedor. Adicionado seletor com bandeira, nome e DDI para 246 países/territórios, com Brasil (+55) como padrão. O usuário informa o número nacional com DDD; país/DDI e número ficam lado a lado na tela móvel.
- Tabela factual local em `src/shared/phone-countries.ts`, extraída dos metadados geográficos Google libphonenumber e conferida com referência ITU (inclui complemento TF/+262; exclui entidades globais de serviço). Sem dependência nova ou consulta em runtime. A primeira consulta no sandbox falhou por DNS; consulta com rede autorizada concluiu.
- `src/core/phone.ts` compõe o telefone internacional, preserva zeros significativos e não duplica um DDI já colado. DDI explícito incompatível com o país e números inválidos geram mensagem; trocar país invalida downloads anteriores.
- Nome e cidade retirados da UI e opcionais no contrato interno. O BR Code mantém campos 59/60 com `PIX`/`NAO INFORMADO` quando ausentes, sem inventar titular ou localização. O nome real apresentado ao pagador depende da consulta do banco à chave; sem validação bancária ou impressão física nesta entrega.
- `npm test`: 57 testes passaram (saída 0); Vitest emitiu o aviso já observado sobre fechamento dos servidores Vite após timeout. `npm run typecheck`: sem erros. `npm run build`: produção concluída com rota `/qr-code` e tipos conferidos.
- `npm run test:e2e`: passou, incluindo `pix-ddi-br-pt-and-mobile`, `pix-neutral-fields-and-svg`, `pix-stl` e invalidação por edição/país; sem erros de página e sem uploads no fluxo monitorado. Captura `07-pix-ddi-mobile.png` inspecionada: seletor/número alinhados, nome/cidade ausentes e nenhuma rolagem horizontal. Bandeiras emoji podem aparecer como letras regionais no Windows; nome e código permanecem visíveis.
- `git diff --check`: sem erros. Documentos donos, memória e Canvas atualizados; `memory:check-docs` conferiu os 10 arquivos. `memory:sync` atualizou e releu 7 arquivos gerenciados no vault; `memory:check` confirmou 0 diferenças. O registro destes resultados também foi sincronizado e conferido ao final; nenhum resultado antigo foi renovado por essa cópia.
- Sem commit, push ou deploy.

## 2026-12-28 — QR Pix com chave e dados de pagamento

- Relato: chave Pix colocada em texto/link não foi reconhecida pelo banco. Inspeção confirmou `QRCode.toDataURL` recebendo a chave como texto puro. Consultados os manuais de Padrões para Iniciação do Pix (§2.6) e BR Code (§2.1) do Banco Central.
- Adicionado modo **Pix com chave** com tipo/chave, nome, cidade e valor opcional; geração local de BR Code estático em `src/core/pix.ts`, Pix Copia e Cola selecionável e exportações PNG/SVG/STL do mesmo conteúdo. Não há consulta bancária, registro de chave, persistência ou dependência nova.
- Campos e dimensões editados invalidam arquivos e respostas assíncronas antigas. QR raster usa escala inteira; placa STL preserva uma borda livre mínima de 4 módulos/2 mm. Interface orienta contraste e leitura da peça impressa.
- Regressões usam o vetor público fictício do BCB (CRC `1D3D`), normalização de tipos de chave/acentos/pontuação, valor opcional/inválido e rejeição de campos incorretos. E2E ampliado com payload oficial, SVG codificando o conteúdo completo, STL Pix, mobile e invalidação por edição.
- `npm test`: 43 testes passaram após revisão de pontuação de nomes e formato de e-mail; saída 0, com aviso do Vitest sobre fechamento de servidores Vite após timeout. Primeira execução teve 41 testes aprovados antes desses dois casos adicionais. `npm run typecheck`: sem erros. `npm run build`: build final de produção concluído, incluindo checagem TypeScript e rota `/qr-code`.
- Primeira tentativa do E2E ampliado parou ao localizar o seletor de modo por seu rótulo exato. Os dois seletores passaram a usar `label` associado explicitamente por `htmlFor`/`id`; build repetido com sucesso. `npm run test:e2e`: nova execução passou com `pix-official-payload-and-svg`, `pix-stl` e `pix-validation-and-invalidation`, sem erros de página ou requisições POST/PUT/PATCH no fluxo monitorado. Captura móvel inspecionada e sem rolagem horizontal; SVG baixado comparado ao QR do payload oficial completo.
- `npm run memory:check-docs`: 10 documentos/Canvas válidos. A tentativa de sincronização no sandbox recebeu `EPERM` no vault; com acesso ampliado autorizado, `memory:sync` atualizou e releu os arquivos gerenciados e o Canvas; `memory:check` confirmou 0 diferenças. Fluxo repetido após o registro dos resultados finais.
- `git diff --check`: sem erros de whitespace.
- Conferência local não equivale a teste em aplicativo bancário ou impressão física.
- Sem commit, push ou deploy.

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
