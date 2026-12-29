---
type: project-map
source: "PRODUCT.md; docs/architecture.md; package.json; git"
evidence: "Mapa inicial montado por inspeção do checkout local."
last_verified: 2026-12-28
invalidate_when: "Mudarem documentos, repositório, arquitetura ou comandos."
---

# Image to STL

Nome do produto: **Contorno Studio**. Conversão local de imagem para SVG/STL no navegador, com prévia 3D e hospedagem Next.js na Vercel.

- [Produto](../PRODUCT.md): escopo e critérios de comportamento.
- [Arquitetura](architecture.md): módulos, processamento e contratos.
- [Mapa visual](architecture.canvas): arquitetura navegável no Canvas do Obsidian.
- [Decisões](decisions.md): escolhas atuais e quando revisitá-las.
- [Qualidade](quality.md): checks reais e limites da evidência.
- [Operação e memória](setup.md): desenvolvimento, vault e sincronização.
- [Memória durável](memory.md): armadilhas comprovadas e regras a preservar.
- [Histórico](changes.md): mudanças e verificações por data.
- [Agentes](agents.md): material selecionado e regras de manutenção.

## Entradas externas

- [GitHub](https://github.com/JoseMJunior/Conversor-imagem-stl)
- [Site conhecido](https://contorno-studio.vercel.app)

Esses endereços vêm da configuração e do histórico. Esta documentação não comprova a versão atualmente publicada. Verificar a revisão do deploy antes de afirmar que um commit está em produção.

## Fontes de verdade

Código e lockfile definem a implementação. As notas versionadas definem a referência mantida junto de cada alteração. O vault é uma projeção dessas notas, com links Obsidian; não substitui inspeção de arquivos e testes.
