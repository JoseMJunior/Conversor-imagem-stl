# Image to STL / Contorno Studio

## Começar aqui

- Leia `PRODUCT.md`, `docs/architecture.md`, `docs/memory.md` e o histórico recente em `docs/changes.md` antes de alterar o projeto.
- Confira `git status`, os arquivos reais e as instruções do diretório. Memória e handoff são contexto, não evidência de execução atual.
- Stack existente: Next.js App Router, React, Tailwind, TypeScript, Manifold WASM e Three.js. Use npm e Node.js 24; versões efetivas estão no lockfile.
- Preserve o processamento local: imagens e modelos não devem ser enviados a um servidor. Não adicionar banco, login, analytics ou serviço de IA sem necessidade expressa.

## Trabalho e validação

- Faça a menor alteração completa. Preserve o trabalho local, acessibilidade, mensagens em português e os contratos geométricos de `docs/architecture.md`.
- Reproduza bugs e acrescente regressões úteis; não crie testes que apenas repetem a implementação. Execute os checks afetados no mesmo turno e leia sua saída.
- Comandos: `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e` (após build, usa Chrome e porta 3010), `npm run test:memory` e `npm run memory:check-docs`.
- Não existe script de lint. Não afirmar que lint, auditoria de dependências, deploy ou E2E passaram sem executá-los.
- Nenhuma dependência, skill global, plugin ou MCP novo sem autorização. A cópia seletiva das duas skills Obsidian já foi solicitada para este projeto.
- Tarefas pequenas ficam no agente principal. Delegação não é obrigatória; quando autorizada, um escritor por arquivo, recursos isolados e revisores somente leitura.
- Pedidos de status não cancelam o trabalho. Bloqueios parciais afetam apenas as etapas dependentes; não repetir comandos idênticos sem evidência nova.
- Commit, push, deploy, mensagens externas e ações destrutivas somente dentro do pedido atual. Não tratar autorizações históricas como publicação automática de toda alteração futura.

## Memória obrigatória em cada atualização

1. Consulte as notas relevantes antes de implementar. O vault local é `image to stl`; seu caminho fica em `.memory.local.json`, ignorado pelo Git.
2. Atualize o documento dono: `PRODUCT.md` (escopo), `docs/architecture.md` (fluxos e contratos), `docs/decisions.md` (decisões), `docs/quality.md` (checks), `docs/setup.md` (operação) ou `docs/agents.md` (governança).
3. Registre lições reutilizáveis em `docs/memory.md`, com `source`, `evidence`, `last_verified` e `invalidate_when`. Não armazenar raciocínio privado, segredos, dados de usuários ou logs completos.
4. Acrescente a mudança e os resultados reais em `docs/changes.md`. Diferencie inspeção estática, teste executado agora e resultado histórico; uma sincronização não renova a validade de evidências antigas.
5. Execute `npm run memory:check-docs`, `npm run memory:sync` e `npm run memory:check`. A sincronização atualiza também `Arquitetura.canvas` e confirma o conteúdo por leitura de volta.
6. Se o vault estiver indisponível ou houver conflito com uma edição manual, preserve os arquivos, conclua as tarefas independentes e informe a pendência. Não considerar a memória sincronizada nem apagar notas para contornar o problema.

O código é a fonte de verdade; as notas canônicas ficam no repositório e sua visualização sincronizada no Obsidian. Para mudar conteúdo gerado, prefira editar a fonte. Notas pessoais não gerenciadas no vault são preservadas. Não há monitor residente, hook de Git ou atualização em segundo plano.

## Capacidades locais

- `.agents/skills/obsidian-markdown/SKILL.md`: sintaxe de notas Obsidian.
- `.agents/skills/json-canvas/SKILL.md`: formato e validação do mapa visual.
- `docs/templates/task-handoff.md`: somente para trabalho inacabado entre sessões.
- Seleção, origem e limites do material copiado: `docs/agents.md` e `.agents/README.md`.
