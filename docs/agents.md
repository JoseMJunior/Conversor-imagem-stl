---
type: reference
source: "Base local agentes: AGENTS.md, templates de projeto/memória e skills Obsidian; seleção autorizada pelo usuário."
evidence: "Inventário e leitura seletiva da base em 2026-12-28, adaptados ao código existente."
last_verified: 2026-12-28
invalidate_when: "Mudarem necessidades do projeto, skills copiadas ou governança."
---

# Agentes e material selecionado

A pasta analisada é a base **agentes**, irmã deste repositório na máquina do usuário. Ela não fazia parte do checkout do conversor. Foi feita adoção seletiva, preservando Next.js/Tailwind/TypeScript e o pipeline local existente.

| Item da base | Adoção neste projeto | Motivo |
| --- | --- | --- |
| `templates/AGENTS.md.template` e princípios de continuidade | `AGENTS.md` adaptado. | Entrada única, menor escopo, verificação real e regras de memória. |
| `templates/product.md.template` | `PRODUCT.md` preenchido com o comportamento atual. | Separar requisitos de implementação e decisões. |
| Templates de arquitetura e qualidade | `docs/architecture.md`, `docs/quality.md` e notas relacionadas. | Orientação concreta de módulos, contratos e checks existentes. |
| Guia `obsidian-memory` | `docs/memory.md`, `docs/setup.md` e sincronizador nativo Node. | Fontes, evidências, validade, conflitos e leitura de volta. |
| `skills/obsidian-markdown` | Cópia integral em `.agents/skills/obsidian-markdown`, com referências. | Wikilinks, frontmatter e notas no formato Obsidian. |
| `skills/json-canvas` | Cópia integral em `.agents/skills/json-canvas`, com exemplos. | Mapa visual nativo e verificável. |
| `templates/task-handoff.md.template` | `docs/templates/task-handoff.md` adaptado. | Continuidade de trabalho inacabado sem poluir memória durável. |

## O que não foi copiado/instalado

- Ferramentas de PostgreSQL, Auth, filas, Sentry e servidores MCP: não há requisito correspondente no conversor.
- Templates de stack nova, scaffolding e catálogos globais: este projeto já tem stack e escopo definidos.
- Pacote ESLint/Biome e hooks: exigiriam adoção própria e não são necessários para documentar a arquitetura.
- Skill de teste web em Python: já existe E2E em Playwright/Node e não é necessário duplicar o fluxo.
- Skill CLI do Obsidian: o aplicativo estava fechado; a escrita direta e o sincronizador cobrem a tarefa sem nova instalação.
- Orquestração obrigatória, fixture completa de harness e prompts de auditoria profunda: custo e escopo desproporcionais a esta adoção; instruções globais não viraram novas features.

## Procedência e licenças

As duas skills Obsidian vêm da cópia local de `obsidianmd/obsidian-skills`. O inventário `.agents/source-manifest.json` registra arquivos e hashes da cópia, sem dados pessoais do caminho de origem. A licença MIT upstream está preservada em `.agents/OBSIDIAN-SKILLS-LICENSE.txt`. Os documentos específicos do conversor foram redigidos/adaptados a partir das estruturas da base, não são uma cópia indiscriminada do toolkit.

Nenhum pacote, plugin, MCP ou configuração global foi instalado por esta adoção. Copiar arquivos locais não prova que um cliente os descobriu automaticamente; `AGENTS.md` fornece os caminhos para consulta explícita.

Veja [Operação](setup.md), [Memória](memory.md) e [Qualidade](quality.md).
