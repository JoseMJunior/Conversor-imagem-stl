---
type: reference
source: "package.json; tests/conversion.test.ts; tests/qrcode.test.ts; tests/pix.test.ts; tests/phone.test.ts; scripts/smoke-web.mjs; scripts/sync-memory.test.mjs"
evidence: "Inventário de checks existentes; resultados de execução ficam no histórico."
last_verified: 2026-12-28
invalidate_when: "Mudarem scripts, ambientes, cenários ou critérios de aceite."
---

# Qualidade

| Comando | O que verifica | Quando usar |
| --- | --- | --- |
| `npm run typecheck` | Tipos TypeScript. | Alterações de TS/TSX ou contratos. |
| `npm test` | Geometria, furos/ilhas, escala, base, STL reimportado, isolamento da prévia, entradas inválidas, matriz QR e SVG; Pix com vetor oficial/CRC, campos neutros, valor opcional; DDI Brasil/Portugal, compartilhados, zeros nacionais, prefixo já colado e incompatível. | Mudanças de conversão/exportação, Pix ou dependências relacionadas. |
| `npm run build` | Build de produção Next.js, geração WASM e checagem integrada de tipos. | Mudanças de UI, assets, rotas, config ou preparação para publicação. |
| `npm run test:e2e` | Chrome, upload/drop PNG/JPG/WebP, dimensões, prévia/base, downloads, falhas de imagem/WASM, mobile; Pix sem nome/cidade, DDIs Brasil/Portugal, SVG codificando o payload completo, STL, erros e invalidação por edição/país; ausência de POST/PUT/PATCH no fluxo monitorado. | Mudanças de UI/worker/exportação; exige build e Chrome instalado, usa porta 3010. |
| `npm run test:memory` | Sincronização, read-back, conflito, preservação de notas pessoais e caminhos inválidos em fixture temporária. | Mudanças no sincronizador ou manifesto. |
| `npm run memory:check-docs` | Notas, metadados, links e integridade do Canvas sem escrever no vault. | Toda alteração de documentação. |
| `npm run memory:check` | Compara vault com a projeção atual, sem escrever. | Após sincronizar ou ao retomar o trabalho. |

Não há script de lint. Não adicionar ESLint/Biome ou hooks bloqueantes sem solicitação. Logs, capturas, coberturas e relatórios ficam ignorados pelo Git. O teste E2E pode apontar para outro endereço com `TEST_URL`; isso não comprova uma revisão específica sem conferir a origem do deploy.

## Critérios que não podem regredir

- SVG e STL compartilham contornos; orientação e furos são preservados.
- Malha fechada, volume positivo, unidades na convenção de milímetros.
- Base conecta as partes sem faces internas; geometria da prévia não modifica o resultado canônico.
- Erros de entrada impedem exportação inválida; erro temporário do WASM permite nova tentativa.
- O fluxo do usuário não envia a imagem nem os arquivos gerados a terceiros.
- Notas locais não são sobrescritas silenciosamente pela sincronização.

## Como registrar evidência

Registrar comando, data, resultado e limite em [Histórico](changes.md). Uma execução antiga não prova o estado atual; inventário de testes também não significa execução. Falhas de ambiente e checks não executados devem ser explícitos. Build/testes não equivalem a pentest, auditoria de dependências nem validação em impressora física.
