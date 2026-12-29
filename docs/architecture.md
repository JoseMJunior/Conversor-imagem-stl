---
type: architecture
source: "src/app; src/components; src/core; src/shared/types.ts; scripts/prepare-wasm.mjs"
evidence: "Inspeção dos módulos no checkout baseado em 2d44d87."
last_verified: 2026-12-28
invalidate_when: "Mudarem módulos, mensagens do worker, formato das malhas ou fronteiras de rede."
---

# Arquitetura

## Contexto e stack observada

Next.js App Router com React e TypeScript; Tailwind via PostCSS. Node.js 24/npm para desenvolvimento e build. Bibliotecas de processamento: d3-contour, Manifold 3D em WebAssembly e Three.js. Versões declaradas: Next 16.4.2, React 19.3.1, Tailwind 4.3.3, Manifold 3.5.4 e Three 0.186.1; o lockfile fixa as resoluções, sem presumir que sejam as versões mais recentes.

Não há banco, API de conversão, fila, login ou persistência de projetos. A Vercel serve o site e os recursos; processamento e downloads ocorrem no cliente.

```mermaid
flowchart LR
    A["Arquivo PNG/JPG/WebP"] --> B["Interface e decodificação local"]
    B --> C["Raster RGBA até 2048 px"]
    C --> D["Web Worker"]
    O["Opções de contorno e dimensões"] --> D
    D --> E["d3-contour: polígonos e furos"]
    E --> F["Manifold WASM: regularização e extrusão"]
    F --> G["ConversionResult"]
    G --> H["SVG / contorno 2D"]
    G --> I["Three.js / prévia 3D"]
    G --> J["STL binário"]
    H --> K["Download local"]
    J --> K
    V["Next.js / Vercel"] -. "entrega JS, CSS e WASM" .-> B
    V -. "mesma origem" .-> F
```

## Ferramenta de QR Code

`src/app/qr-code/page.tsx` fornece a segunda área de criação. A biblioteca `qrcode` gera PNG e SVG no navegador a partir do texto/link ou payload Pix. PNG usa escala inteira de 8 pixels por módulo; PNG/SVG preservam margem de 4 módulos. Para STL, a página lê o PNG em um Canvas e reutiliza `conversion.worker.ts` com detecção de tons escuros e opções geométricas locais. A conversão cria os módulos elevados sobre uma placa de 1 mm, com margem de pelo menos 4 módulos e nunca inferior a 2 mm; largura do desenho e relevo são configuráveis. O STL é exportado pelo mesmo `core/export.ts` e segue a convenção de coordenadas em milímetros.

`src/core/pix.ts` monta BR Code estático local por campos TLV: formato 00, arranjo/chave em 26, categoria 52, moeda BRL 53, valor opcional 54, país 58, nome 59, cidade 60, referência `***` em 62-05 e CRC16 em 63 (incluindo o sufixo `6304` no cálculo). Nome/cidade são opcionais na API interna, removem acentos e respeitam 25/15 caracteres quando fornecidos. O formulário não os solicita; ausentes/vazios, os campos EMV 59/60 recebem `PIX` e `NAO INFORMADO`. Estes são valores técnicos neutros, não dados de um recebedor identificado. O nome apresentado ao pagador vem da consulta bancária ao DICT, conforme [esclarecimento do BCB sobre Merchant Name](https://github.com/bacen/pix-api/issues/157). Cidade continua no payload para preservar sua estrutura, sem alegar geolocalização ou consulta de conta.

Em telefone, o formulário seleciona a região (Brasil por padrão) e `src/core/phone.ts` combina seu DDI com o número nacional. Preserva zeros significativos, aceita colagem com `+DDI` sem duplicar o prefixo e rejeita DDI explícito incompatível com o país selecionado. O total fica limitado a 15 dígitos. CPF/CNPJ removem pontuação, e-mail e chave aleatória são normalizados. A validação é de formato, sem consulta ao DICT ou prova de cadastro/titularidade.

`src/shared/phone-countries.ts` contém 246 países/territórios com nomes em português e DDIs geográficos, sem códigos globais de serviço. É uma tabela factual local consultada em 2026-12-28 a partir de [Google libphonenumber](https://github.com/google/libphonenumber/blob/master/resources/PhoneNumberMetadata.xml), com referência aos [planos da ITU](https://www.itu.int/oth/T0202.aspx?parent=T0202) e complemento TF/+262. Nenhuma implementação ou dependência da biblioteca é instalada; mudanças nos planos de numeração exigem revisão explícita da tabela. DDIs compartilhados preservam opções por território; o número nacional deve incluir o código de área. Bandeiras são emojis com nome/código textual para acessibilidade e plataformas sem suporte ao glifo.

Referências consultadas: [Manual de Padrões para Iniciação do Pix, seção 2.6](https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Regulamento_Pix/II_ManualdePadroesparaIniciacaodoPix.pdf) e [Manual BR Code, seção 2.1](https://www.bcb.gov.br/content/estabilidadefinanceira/spb_docs/ManualBRCode.pdf). O teste usa o vetor público fictício com CRC `1D3D`. Ao editar dados, modo ou dimensões, a página limpa os arquivos e incrementa o ID para ignorar respostas antigas, inclusive durante a geração assíncrona. PNG/SVG ficam disponíveis mesmo se o motor STL falhar.

Nenhum conteúdo do QR ou arquivo gerado é enviado a uma API. O limite de dados é validado pela biblioteca QR durante a geração; textos longos podem não caber.

## Mapa de responsabilidades

| Área | Código | Responsabilidade |
| --- | --- | --- |
| Página | `src/app/page.tsx`, `layout.tsx`, `globals.css` | Entrada App Router, metadados, idioma e estilos responsivos. |
| QR Code | `src/app/qr-code/page.tsx` | Entrada de texto/link, geração PNG/SVG local, adaptação para raster e exportação STL via worker. |
| Pix | `src/core/pix.ts` | Normalização dos campos e montagem BR Code estático com valor opcional e checksum CRC16. |
| Telefone/DDI | `src/core/phone.ts`, `src/shared/phone-countries.ts` | Lista local de países/territórios e composição do telefone internacional sem duplicar prefixos. |
| Estado/UI | `src/components/ContornoStudio.tsx` | Upload/drop, opções, abas, mensagens, debounce de 220 ms, controle de resultados atuais e download por Blob. |
| Imagem | `src/components/image.ts` | Extensão/tamanho, decode, redução proporcional, Canvas e raster RGBA; criação/liberação de URL local. |
| Worker | `src/components/conversion.worker.ts` | Inicialização sob demanda do WASM, recuperação de falhas, mensagens com ID e transferência dos buffers de malha. |
| Geometria | `src/core/convert.ts` | Validação, segmentação, contornos, furos, simplificação, filtro de área, escala, extrusão e união com placa. |
| Exportação | `src/core/export.ts` | Cópias dos buffers para BufferGeometry; normais e STLExporter binário. |
| Prévia | `src/components/Preview3D.tsx` | WebGL, câmera, controles, iluminação e grade; descarte de recursos ao desmontar. |
| Contratos | `src/shared/types.ts` | Opções, raster, resultados e mensagens tipadas. |
| Build WASM | `scripts/prepare-wasm.mjs` | Copia loader/binário da dependência fixa para `public/wasm` em postinstall/build. |

## Pipeline geométrico

1. Modo automático identifica transparência (`alpha < 128` em algum pixel); caso contrário, usa a luminância média das bordas para escolher tons escuros/claros.
2. Segmentação gera valores em uma grade com margem zero, fechando contornos que tocam a borda; limiar e inversão selecionam a região.
3. d3-contour produz MultiPolygon. O eixo Y é convertido para coordenadas geométricas; Manifold usa preenchimento `EvenOdd` para preservar furos e ilhas.
4. Simplificação em pixels e filtro de área por componente ocorrem antes da escala. A largura desejada é aplicada ao bounding box, preservando a proporção.
5. Os mesmos polígonos geram o SVG (`fill-rule="evenodd"`) e a extrusão 3D. O SVG troca Y de volta para coordenadas de tela.
6. Sem base, extrusão do desenho parte de Z=0. Com base, extrusão ocupa placa + relevo; a união booleana com o bloco retangular remove faces internas sobrepostas.
7. Malha deve ter status `NoError` e não ser vazia. Handles Manifold são liberados em `finally`; os buffers devolvidos são cópias.

## Contratos e valores padrão

`WorkerRequest = { id, image: { width, height, data }, options }`. `WorkerResponse` devolve `{ id, result }` ou `{ id, error }`. A UI compara IDs e identidade de imagem/opções para descartar respostas antigas e bloquear downloads desatualizados.

`ConversionResult` contém SVG, `positions: Float32Array`, `indices: Uint32Array`, dimensões, altura total, número de partes/furos/triângulos, volume e modo detectado.

Padrões: modo `auto`, limiar 128, inversão desligada, simplificação 0,5 px, área mínima 0 px², largura 100 mm, relevo 3 mm, base desligada, placa 2 mm e margem 3 mm. Dimensões configuradas precisam ser finitas, positivas e até 10.000 mm; margem aceita zero. O core também impõe raster de até 2.048 × 2.048.

`parts` conta componentes do desenho, mesmo quando a base os une. `width`/`height` descrevem o desenho; a placa acrescenta duas margens a cada dimensão. STL não codifica unidade: o usuário deve importar em milímetros.

## Fronteiras de privacidade e recursos

O navegador carrega `/wasm/manifold.js` e `/wasm/manifold.wasm` da mesma origem. `postMessage` é comunicação local, não upload. A UI não usa banco, cookies, localStorage ou analytics próprio. Isso não significa ausência de logs de acesso da hospedagem ou garantia absoluta de segurança.

Não compartilhar buffers mutáveis da prévia com o resultado canônico; uma transformação visual não pode deslocar o STL. Libere object URLs, renderer, geometria, materiais e controles. Assets WASM são gerados e ignorados no Git; não ignorar no deploy os arquivos que o build precisa gerar.

## Documentação e memória

`AGENTS.md` orienta a manutenção. Notas em `docs/` e `PRODUCT.md` são versionadas; `scripts/sync-memory.mjs` publica somente os arquivos do manifesto em um vault local configurado. Esse fluxo não faz parte do runtime do site. Consulte [Operação](setup.md), [Memória](memory.md) e [Decisões](decisions.md).
