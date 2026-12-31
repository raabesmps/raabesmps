# G7.7.2-D: The Technical Library

Situação: aguarda homologação da direção criativa. Código medido: commit `6624e3c` do branch `feat/profile-readme-v2`.

## Composição

- Título "The Technical Library" em Fraunces, como H2.
- "Favorite volumes": quatro livros numa prateleira, com as marcas do Simple Icons e o nome em Fraunces. Uma fileira acima de 1011 px de janela; 2x2 até 1011 px. Abaixo, a linha nativa "PHP · Laravel · Vue.js · TypeScript".
- Os livros são desenhos vetoriais feitos para esta etapa, no vocabulário das capas (lombada com nervuras, cantoneiras douradas, couro texturizado, ramo). Não são ilustrações pintadas como as capas.
- Cinco anotações numeradas: etiqueta de papel à esquerda do título (H3 nativo) e tecnologias em texto nativo abaixo.
- Gato bibliotecário: a arte `books` original sobre uma prateleira. À direita das anotações no desktop; centralizado acima delas até 1011 px. Estático, num arquivo próprio por largura, que a futura animação pode substituir.

## Anotações em duas colunas: não implementadas

A direção pediu duas colunas "preferencialmente". Com texto nativo, o GitHub só as permite com `<table>`, que desenha bordas em todas as células (`style` e `class` são removidos). A alternativa está em `docs/previews/library-layouts.md`. Ficou uma coluna, com o gato ao lado no desktop. A escolha continua aberta.

## Recorte da arte `books`

Removidos o borrão creme do chão e as sobras entre as folhas: 2.523 pixels passaram a transparentes em `assets/editorial/art/books.webp`. Nada foi desenhado e o original não mudou. Em ampliação, restam poucos pontos claros na borda das folhas.

## Validação

No GitHub real (visualização de arquivo, enviada antes a um branch temporário) e no perfil simulado (o mesmo HTML inserido na página de perfil). Chromium e Firefox, claro e escuro, 1280, 768, 390 e 360 px.

- Sem rolagem horizontal, imagem além da coluna, imagem quebrada ou tabela.
- Todas as tecnologias de cada anotação começam na mesma margem esquerda.
- Firefox, visualização de arquivo, tema escuro, 768 e 390: a caixa de linha do título "01" toca a imagem do gato em 1 px de arredondamento. Não há sobreposição visível.
- README antes e depois da biblioteca idêntico ao de `6239606`; abertura e estante com as mesmas alturas.
- Chromium: a busca encontra os 27 termos testados (todas as tecnologias, "Favorite volumes" e um título de anotação); a âncora `#technical-library` funciona.
- Árvore de acessibilidade do Chromium: H2, cinco H3, textos alternativos nos livros e no gato; etiquetas decorativas não são anunciadas.
- A seção não tem links nem controles próprios além dos permalinks que o GitHub cria.
- `node --test`: 25 de 25. `validate-readme.mjs`: aprovado.
- Contraste calculado sobre a cor base, sem a textura: nomes nos livros de 5,3:1 a 6,8:1; números nas etiquetas 10,2:1.

## Altura da seção (perfil simulado, Chromium)

| Largura | Antes | Depois |
| --- | --- | --- |
| 1280 | 568 px | 1040 px |
| 390 | 936 px | 1387 px |

## Peso

| Medida | Valor | Limite |
| --- | --- | --- |
| Acréscimo por visita sem cache | 41 a 55 KB | meta de 100 KB |
| Visita completa sem cache | 1,05 a 1,07 MB, 34 arquivos | 1,5 MB |
| Arquivos referenciados pelo README | 76 arquivos, 2.192.517 bytes | 4 MB |
| Maior arquivo (`assets/rodolfo/footer.gif`, seção antiga) | 326.248 bytes | 500 KB |

## Assets

- Novos em `assets/editorial/library`: `volumes-row.webp` (46,5 KB), `volumes-stacked.webp` (59,7 KB), `librarian-small`, `-medium` e `-wide.webp` (cerca de 20 KB cada), `note-01` a `note-05.svg` (menos de 2 KB cada).
- Novo: `assets/editorial/art/books.webp` (22,9 KB), a arte limpa.
- Deixaram de ser referenciados e continuam no repositório: os SVGs de `assets/components/technical-library`.

## Limitações

- Onde o título de uma anotação ocupa duas linhas (coluna de cerca de 300 px), sobra um espaço maior antes das tecnologias.
- "AWS SQS" segue o conteúdo desta etapa; a versão em português, não alterada, ainda diz "Amazon SQS" e "Frontend".
- A lista em inglês deixou de estar dentro de "Read the library as text": agora é o próprio conteúdo visível.
- As imagens WebP são geradas por `scripts/editorial/library.mjs`, fora do teste de determinismo.

## Não testado

Leitor de tela, Safari, aplicativo do GitHub, aparelhos reais e tema do GitHub diferente do tema do sistema. Não há declaração de conformidade com a WCAG.

## Fora desta etapa

Colofão, animações e homologação final não foram iniciados.
