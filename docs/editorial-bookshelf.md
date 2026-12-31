# G7.7.2-C: The Developer's Bookshelf

Situação: aguarda homologação da direção criativa. Código medido: commit `b42dbed` do branch `feat/profile-readme-v2`.

## Composição C+

- Uma obra por linha, na ordem Mês Certo, Howler, Erilea Map, Divino. Sem tabelas.
- Acima de 1011 px de janela, a capa flutua (`align`) alternando esquerda e direita, com o texto ao lado.
- Até 1011 px, a mesma imagem ocupa a coluna inteira: capa centralizada, texto abaixo.
- Cada livro se apoia numa prateleira desenhada na própria imagem. Um arquivo serve aos dois temas.
- Título de cada obra em Fraunces, na cor da capa, como H3. Título da seção em H2: "The Developer’s Bookshelf" (o texto "Selected projects" saiu).
- Descrição, tecnologias e links em texto nativo. A descrição começa pelo nome da obra, para que ele seja pesquisável.
- Capturas em seções expansíveis. Divino: "Personal, private project", sem links.

## Howler

O resíduo branco era um recorte transparente em meia-lua na base da capa, com um risco fino, por onde o fundo claro aparecia. O trecho foi preenchido copiando a faixa vizinha da própria capa, com ajuste de 1 a 2 px na inclinação. Nada foi desenhado e o original em `assets/projects` não mudou. Em ampliação de 6x ainda se veem degraus de 1 px na emenda.

## Validação

No GitHub real (visualização de arquivo, enviada antes a um branch temporário) e no perfil simulado (o mesmo HTML inserido na página de perfil). Chromium e Firefox, claro e escuro, 1280, 768, 390 e 360 px.

- Sem rolagem horizontal, imagem quebrada, tabela, borda ou texto sobre a capa.
- Alternância em 1280; empilhamento em 768, 390 e 360.
- As três capturas abrem pelo teclado.
- A altura da abertura é a mesma da G7.7.2-B.1 e o trecho do README anterior à estante é idêntico ao de `a4f1eed`. O trecho a partir de "The Technical Library" também.
- Chromium: a busca encontra o começo das quatro descrições, "PostgreSQL", "Leaflet", "PHPUnit", "HTML · JavaScript" e "private project"; a âncora `#bookshelf` funciona.
- Árvore de acessibilidade do Chromium: H2 da seção, quatro H3, textos alternativos nas capas, links e três grupos expansíveis.
- Links do portfólio, demonstrações e repositórios: 200.
- `node --test`: 24 de 24. `validate-readme.mjs`: aprovado.

## Altura da seção (perfil simulado, Chromium, tema claro)

| Largura | Antes (grade 2x2) | Depois |
| --- | --- | --- |
| 1280 | 720 px | 1284 px |
| 390 | 1659 px | 2169 px |

A seção ficou mais alta: uma obra por linha e capas maiores.

## Peso

| Medida | Valor | Limite |
| --- | --- | --- |
| Transferido em visita sem cache (1280, 768, 390) | 1,00 a 1,02 MB, 27 arquivos | 1,5 MB |
| Segunda visita | cerca de 4 KB | |
| Arquivos referenciados pelo README | 66 arquivos, 2.284.546 bytes | 4 MB |
| Maior arquivo (`assets/rodolfo/footer.gif`, seção antiga) | 326.248 bytes | 500 KB |

## Assets

- Novos: 12 imagens em `assets/editorial/books` (quatro livros em três larguras, 50 a 68 KB cada) e 8 títulos `assets/editorial/titles/book-*.svg`.
- Deixaram de ser referenciados e continuam no repositório: os SVGs de `assets/components/project-cards`.
- Os seis `markers/*-narrow.svg` continuam no repositório.

## Limitações

- O nome de cada obra aparece três vezes: na capa, no título e no começo da descrição.
- A alternância depende da largura da janela, não da coluna.
- Ao abrir uma captura no desktop, ela aparece na coluna do texto ou abaixo da capa, conforme o espaço.
- As capas em WebP são geradas por `scripts/editorial/books.mjs`, fora do teste de determinismo.

## Não testado

Leitor de tela, Safari, aplicativo do GitHub, aparelhos reais e tema do GitHub diferente do tema do sistema. Não há declaração de conformidade com a WCAG.

## Fora desta etapa

Biblioteca técnica, colofão e animações não foram iniciados.
