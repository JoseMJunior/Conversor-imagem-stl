---
type: business-rule
source: "README.md; src/components/ContornoStudio.tsx; src/app/qr-code/page.tsx; src/core/pix.ts; src/shared/types.ts"
evidence: "Inspeção do código e do escopo acordado; não é uma validação de produção."
last_verified: 2026-12-28
invalidate_when: "Mudarem entradas, saídas, público ou estratégia de processamento."
---

# Produto

Contorno Studio é um conversor web de logos e desenhos para SVG em uma cor ou STL com espessura. Público: pessoas preparando desenhos vetoriais e peças para impressão 3D; uso individual em desktop e celular, sem conta.

A ferramenta também oferece uma rota de QR Code: o usuário informa texto ou link e baixa PNG, SVG ou STL com os módulos em relevo sobre uma placa.

Para pagamentos, a opção **Pix com chave** recebe tipo de chave (CPF, CNPJ, e-mail, telefone ou aleatória), chave e valor opcional. Em telefone, o usuário seleciona país/DDI e informa o número com DDD; Brasil (+55) é o padrão. Nome e cidade não são solicitados no formulário. Gera um QR Pix estático e o Pix Copia e Cola correspondente. Colar somente uma chave no modo texto produz um QR de texto; nesse modo, pagamentos exigem o Pix Copia e Cola completo do banco. O site verifica formatos locais; cadastro, titularidade e pagamento são conferidos pelo banco.

## Fluxo e limites

1. Selecionar ou arrastar PNG, JPG ou WebP de até 50 MB.
2. Ajustar detecção por transparência/contraste, limiar, inversão, simplificação e remoção de pequenas partes.
3. Definir largura em milímetros; a altura acompanha a proporção do contorno, excluindo bordas vazias.
4. Conferir original, vetor e prévia 3D com rotação/zoom.
5. Baixar SVG ou STL. Base retangular opcional une partes separadas somente no STL.

Imagens acima de 2.048 pixels no maior lado são reduzidas proporcionalmente, com aviso. SVG preserva contornos e furos em uma cor. STL representa a extrusão desses mesmos contornos; com base, espessura total = placa + relevo. Furos do relevo terminam na placa.

## Invariantes de produto

- Imagens e modelos permanecem no navegador; não há armazenamento de arquivos em servidor, banco, autenticação, analytics próprio ou API de IA.
- A abertura inicial requer internet para carregar o site e o WASM; não existe garantia de funcionamento offline após fechar/recarregar a página.
- Exportação bloqueada enquanto o resultado não corresponde à imagem e às opções atuais.
- Sem base, partes soltas mantêm suas posições no mesmo arquivo. A prévia não pode alterar a malha original exportada.
- QR Codes e seus arquivos são gerados no navegador; o STL usa módulos escuros em relevo e uma placa plana.
- QR Pix é estático, sem registro de chave ou confirmação de recebimentos no site. Nome/cidade permanecem no payload como campos técnicos neutros; valor vazio permite preenchimento pelo pagador. Dados não são persistidos.
- O seletor DDI contém uma tabela local de países e territórios; bandeira, nome em português e código numérico identificam as opções. A lista não faz consultas de rede durante o uso.
- QR impresso em 3D requer contraste entre base clara e módulos escuros e conferência de leitura da peça; relevo sozinho não garante leitura.
- Falta de WebGL limita a prévia; contorno e exportação devem continuar disponíveis.

## Fora do escopo atual

Reconstrução de objetos completos por IA, relevo fotográfico, SVG multicolorido, edição CAD, histórico persistente, lotes, login e aplicativo desktop. A implementação Electron inicial foi substituída por Next.js.

Veja [Arquitetura](docs/architecture.md), [Decisões](docs/decisions.md) e [Qualidade](docs/quality.md).
