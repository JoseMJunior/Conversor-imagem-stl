---
type: reference
source: "package.json; scripts/prepare-wasm.mjs; scripts/sync-memory.mjs; vercel.json"
evidence: "Configuração observada e fluxo de manutenção adotado neste projeto."
last_verified: 2026-12-28
invalidate_when: "Mudarem runtime, comandos, destino do vault ou regras de deploy."
---

# Operação e memória

## Desenvolvimento e deploy

Node.js 24 e npm. `npm ci` prepara o loader/binário WASM; `npm run dev` inicia Next.js. `npm run build` e `npm start` usam a versão de produção. O bundler configurado é webpack.

A Vercel usa preset Next.js, `npm ci` e `npm run build`. Não há variáveis de ambiente obrigatórias na aplicação atual. `.vercel/` guarda vínculo local, não deve ser versionado nem copiado ao vault. O repositório conhecido é [Conversor-imagem-stl](https://github.com/JoseMJunior/Conversor-imagem-stl); não presumir integração Git/deploy automática.

Veja [Qualidade](quality.md) antes de executar checks. Alterações exclusivamente na documentação não exigem build web nem E2E se nenhum contrato de runtime foi afetado.

## Vault Obsidian

Nome solicitado: **image to stl**. A configuração local `.memory.local.json` tem somente `vaultPath` com o caminho absoluto escolhido pelo usuário. Esse arquivo fica ignorado pelo Git e pelo deploy; `.memory.local.example.json` é um exemplo portátil sem credenciais.

```sh
npm run memory:check-docs
npm run memory:sync
npm run memory:check
```

Também é possível fornecer um destino explicitamente: `node scripts/sync-memory.mjs --vault "CAMINHO_ABSOLUTO"`. Não há destino implícito nem leitura de vault não selecionado. Sem configuração, o comando falha com orientação e não cria arquivos.

O manifesto `docs/obsidian/manifest.json` seleciona as fontes e nomes das notas. A sincronização converte links dessas fontes em wikilinks, copia o Canvas, cria a configuração mínima de um vault novo e registra hashes dos arquivos gerenciados em `.image-to-stl-memory.json` no próprio vault. A marca é um controle de conflitos, não contém código privado ou credenciais.

## Regras de atualização

1. Ler fonte canônica e memória antes de trabalhar. Conferir Git e caminhos reais.
2. Atualizar documento dono, lições reutilizáveis e [Histórico](changes.md), incluindo checks realmente executados.
3. Rodar a validação documental, sincronizar e conferir a comparação final por leitura de volta.
4. Caso uma nota gerenciada tenha edição manual divergente, a sincronização aborta antes de escrever. Ler a nota, reconciliar com a fonte e preservar sua edição; não existe flag `--force`.
5. Notas pessoais fora do manifesto e configurações já existentes do Obsidian são preservadas. O sincronizador nunca apaga arquivos do vault.
6. Disco ausente ou permissão negada: manter a documentação no repo, informar a sincronização pendente e retomar quando o destino estiver acessível.

O vault não se atualiza sozinho por watcher, relógio ou hook: a regra de manutenção em `AGENTS.md` exige a atualização explícita a cada entrega. Sessões com acesso ao projeto podem reler essa instrução.

## Abrir no Obsidian

Use **Open folder as vault / Abrir pasta como vault** e selecione a pasta configurada, depois abra `Inicio.md` ou `Arquitetura.canvas`. O CLI instalado exige o aplicativo em execução; arquivos Markdown/Canvas continuam utilizáveis quando ele estiver fechado. A criação em disco e a validação estrutural não comprovam renderização na UI do Obsidian.
