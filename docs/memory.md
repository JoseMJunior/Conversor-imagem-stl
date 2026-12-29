---
type: feedback
source: "src/core/export.ts; src/components/conversion.worker.ts; tests/conversion.test.ts; AGENTS.md"
evidence: "Lições conferidas no código; executar os testes afetados antes de validar uma nova mudança."
last_verified: 2026-12-28
invalidate_when: "Mudarem buffers, loader WASM, pipeline, política de privacidade ou fonte da memória."
---

# Memória durável

## A prévia pode alterar acidentalmente o arquivo exportado

- `source`: `src/core/export.ts`, `src/components/Preview3D.tsx`.
- `evidence`: `geometryFrom` copia `positions` e `indices`; o teste de regressão transforma a cópia e compara buffers e STL antes/depois.
- `last_verified`: 2026-12-28 por inspeção; nova execução é registrada no histórico.
- `invalidate_when`: mudar a propriedade dos buffers, os construtores Three.js ou o caminho da exportação.
- Regra: nunca remover `slice()` sem uma estratégia equivalente de isolamento e teste.

## Carregar o WASM fora do tratamento de requisições quebra a recuperação

- `source`: `src/components/conversion.worker.ts`, `scripts/smoke-web.mjs`.
- `evidence`: `getEngine()` inicializa dentro do `try/catch`, reseta a Promise após falha e permite tentativa ao ajustar opções; E2E simula resposta 503.
- `last_verified`: 2026-12-28 por inspeção.
- `invalidate_when`: mudar inicialização, tratamento de rede ou ciclo de vida do worker.
- Regra: não transformar falha transitória em Promise rejeitada permanente nem exportação habilitada.

## STL não tem metadados de unidade e a base altera as dimensões finais

- `source`: `src/core/convert.ts`, `src/shared/types.ts`.
- `evidence`: coordenadas são escaladas em mm; placa vai de `-margin` a `width+margin`, e Z total é placa + relevo.
- `last_verified`: 2026-12-28 por inspeção.
- `invalidate_when`: mudar escala, origem, espessura/base ou formato de exportação.
- Regra: largura da UI é a do desenho; importação no fatiador deve usar milímetros. `parts` é contagem do desenho, não conectividade final da placa.

## Privacidade é uma fronteira arquitetural, não uma promessa absoluta

- `source`: `PRODUCT.md`, UI e worker.
- `evidence`: processamento por Canvas/WASM e download Blob; nenhuma API de conversão ou persistência de usuários no código.
- `last_verified`: 2026-12-28 por inspeção; não houve nova auditoria de produção nesta manutenção.
- `invalidate_when`: adicionar analytics, upload, banco, API, integração externa ou outra origem de assets.
- Regra: não prometer ausência total de coleta pela hospedagem nem segurança garantida.

## Memória não é evidência executável

- `source`: `AGENTS.md`, [Operação e memória](setup.md).
- `evidence`: notas versionadas com condições de invalidação; sincronizador verifica leitura de volta e bloqueia conflitos.
- `last_verified`: 2026-12-28, configuração inicial.
- `invalidate_when`: mudar fonte canônica, pasta do vault ou fluxo de entrega.
- Regra: ler código/Git novamente; atualizar [Histórico](changes.md) e sincronizar após cada alteração. Não renovar `last_verified` só por copiar arquivos.

## QR Code mantém o mesmo caminho geométrico local

- `source`: `src/app/qr-code/page.tsx`, `src/components/conversion.worker.ts`, `src/core/export.ts`.
- `evidence`: PNG/SVG são derivados da biblioteca local `qrcode`; STL usa pixels do Canvas, worker local e exportador existente.
- `last_verified`: 2026-12-28 por inspeção; confirmar com os checks registrados no histórico desta entrega.
- `invalidate_when`: mudar a ferramenta QR, a geração/exportação, o worker ou a fronteira de privacidade.
- Regra: não enviar o texto do QR para serviços remotos; preservar rasterização e exportação no navegador.

## Chave Pix avulsa não é um payload de pagamento

- `source`: `src/core/pix.ts`, `src/app/qr-code/page.tsx`, `tests/pix.test.ts`, `scripts/smoke-web.mjs`.
- `evidence`: geração genérica codifica texto; Pix estático monta BR Code completo e tem regressão pelo vetor público fictício do Banco Central, inclusive CRC `1D3D`. O histórico informa a execução real dos checks.
- `last_verified`: 2026-12-28 por inspeção e testes locais; sem validação em aplicativo bancário ou impressora.
- `invalidate_when`: mudar campos Pix/CRC, normalização, biblioteca QR ou controle de resultados atuais.
- Regra: nunca tratar CPF, telefone, e-mail ou chave aleatória isolados como QR de pagamento. Usar o modo Pix (que completa os campos EMV) ou o Pix Copia e Cola completo; verificar cadastro no banco. Ao editar, invalidar PNG, SVG e STL e ignorar respostas de gerações antigas.

## DDI e campos ocultos do Pix têm contratos distintos

- `source`: `src/core/phone.ts`, `src/shared/phone-countries.ts`, `src/core/pix.ts`, `tests/phone.test.ts`, `tests/pix.test.ts`.
- `evidence`: país selecionado fornece o prefixo; colagem de telefone internacional compatível não duplica DDI. Nome/cidade ausentes usam `PIX` e `NAO INFORMADO` nos campos 59/60, mantendo a estrutura BR Code.
- `last_verified`: 2026-12-28 por inspeção; execuções e seus limites registrados no histórico.
- `invalidate_when`: mudar tabela de países, composição do telefone, campos técnicos EMV ou identificação bancária.
- Regra: retirar campos do formulário não significa apagar TLVs obrigatórios do QR. Não inventar titular/cidade nem afirmar consulta bancária; o banco identifica o recebedor. Preservar zeros nacionais e códigos compartilhados; mudança de DDI invalida os arquivos anteriores.
