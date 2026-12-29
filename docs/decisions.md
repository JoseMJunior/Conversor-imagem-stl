---
type: architecture
source: "package.json; src/components; src/core; histórico da conversa e do Git"
evidence: "Decisões extraídas da implementação atual; sem nova avaliação de provedores."
last_verified: 2026-12-28
invalidate_when: "Um requisito novo contrariar uma decisão ou a implementação deixar de segui-la."
---

# Decisões

| Decisão atual | Motivo / evidência | Reavaliar quando |
| --- | --- | --- |
| Aplicação web Next.js na Vercel | Pedido do usuário substituiu o programa Windows inicial; App Router e `vercel.json` existem no checkout. | Houver novo pedido de desktop ou outra hospedagem. |
| Conversão no navegador | Privacidade dos arquivos e ausência de custos por conversão; Canvas + worker + WASM. | Um requisito exigir processamento remoto, com autorização e revisão de privacidade. |
| Pix estático como modo explícito | Chave em QR de texto não contém os campos de pagamento. Montagem BR Code local, sem dependência nova ou acesso bancário. | Houver pedido de cobrança dinâmica, consulta/registro de chaves ou confirmação de recebimento. |
| Pix sem nome/cidade no formulário, DDI em lista local | Pedido do usuário: somente chave/valor e país selecionável para telefone. Campos EMV obrigatórios usam valores neutros no payload; identidade é consultada pelo banco. DDIs não dependem de API durante o uso. | Mudarem requisitos BR Code, compatibilidade bancária ou planos de numeração dos países. |
| Contorno extrudado, sem reconstrução IA | Logos/desenhos e SVG em uma cor foram escolhidos no escopo. | O usuário pedir relevo fotográfico, multicores ou objeto completo. |
| Worker e IDs de requisição | Processamento pesado separado da UI; resultado só exportável quando corresponde às opções atuais. | Mudar concorrência/cancelamento ou mover a conversão. |
| Manifold para sólidos e união da base | Preserva furos e produz união geométrica; não basta concatenar malhas sobrepostas. | Trocar biblioteca ou contratos de exportação, com testes de fechamento/volume. |
| Cópia dos buffers para prévia | `geometryFrom` usa `slice()`; teste protege posições e STL contra transformação visual. | Mudar propriedade/imutabilidade dos buffers. |
| WASM de mesma origem e versão fixa | O build copia os arquivos de Manifold 3.5.4; loader do worker ignora o bundling do ramo Node. | Atualizar WASM, Next/bundler, política de cache ou caminho público. |
| Documentação versionada + vault dedicado | Referência portátil e recuperável mesmo sem acesso ao disco do vault. | Mudar o destino da memória ou introduzir colaboração direta no vault. |
| Sincronização explícita em cada entrega | Evita watcher residente, dependências extras e hooks que afetem Git/deploy. `AGENTS.md` exige atualização junto do código. | O usuário pedir automação residente ou agendada. |

Veja [Arquitetura](architecture.md) para implementação e [Histórico](changes.md) para evidências por alteração. Datas de decisões históricas não devem ser inventadas; a data desta nota indica a conferência do estado local.
