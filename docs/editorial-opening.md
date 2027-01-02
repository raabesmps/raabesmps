# G7.7.2-B e B.1: abertura e impacto profissional

Situação: aguarda homologação. Código medido: commit `5c125d4` do branch `feat/profile-readme-v2`.

## O que a abertura contém

Banner original (claro e escuro), identificação em versão estreita até 1011 px, navegação em texto, título "Hello, curious human.", apresentação em texto nativo, nota, assinatura, disponibilidade, idiomas, gato curioso sobre a prateleira (estático, com duas sobras de fundo removidas do recorte; a arte original não foi alterada) e "Professional impact".

Do fim de "Professional impact" para baixo, o README ainda é o da composição G7.6.

## D13-D: marcadores compactos

- Três linhas, cada uma com o marcador flutuando à esquerda (`align="left"`) e a legenda em texto nativo à direita, encerradas por `<br clear="left">`. Sem tabela.
- O renderizador do GitHub preservou os dois atributos. A composição foi enviada a um branch temporário, medida no GitHub e só então levada ao branch do PR.
- Marcador de 80 × 109 px; o número desenhado fica com cerca de 17,6 px. Mesma identidade, cores, textura e desenho.
- Acima de 1011 px, os arquivos dos marcadores têm 150 px de espaço vazio à esquerda, para aproximar o conjunto do centro.
- Os marcadores usam `alt=""`: a legenda traz o resultado completo.

## Densidade

- Margens vazias dos SVGs reduzidas: os seis títulos, a identificação e a ilustração do gato. Isso altera também os títulos das etapas futuras.
- Nota e assinatura passaram a formar um único parágrafo.

Altura do topo do README até "Selected projects", em px (Chromium, tema claro). "Antes" é o commit `f0ce69b`.

| Largura | Perfil antes | Perfil depois | Variação | Arquivo antes | Arquivo depois | Variação |
| --- | --- | --- | --- | --- | --- | --- |
| 1280 | 1351 | 1272 | −5,8% | 1396 | 1307 | −6,4% |
| 768 | 1849 | 1243 | −32,8% | 2124 | 1366 | −35,7% |
| 390 | 1832 | 1396 | −23,8% | 1977 | 1492 | −24,5% |
| 360 | 1740 | 1368 | −21,4% | 1889 | 1480 | −21,7% |

Tema escuro e Firefox diferem desses valores em poucos pixels, com variação percentual próxima. "Perfil" é uma simulação: o HTML renderizado pelo GitHub foi inserido na página de perfil.

## Validação realizada

- Chromium e Firefox, temas claro e escuro, em 1280, 768, 390 e 360 px, nas visualizações de arquivo e de perfil: sem rolagem horizontal, sem imagem além da coluna e sem imagem quebrada.
- As três legendas começam à direita do próprio marcador, nos mesmos dois eixos. Na simulação de perfil, ficam dentro da altura do marcador (ver a exceção abaixo).
- Chromium: a busca na página encontra as três legendas e a nota; a ordem de tabulação começa em Portfolio, LinkedIn, Email e Português; "Português" leva à seção em português; as âncoras `#hello` e `#professional-impact` funcionam.
- Árvore de acessibilidade do Chromium: um H1, os H2 "Hello, curious human." e "Professional impact", três parágrafos de legenda; os marcadores não são anunciados.
- `node --test`: 22 de 22. `validate-readme.mjs`: aprovado.
- Links: o portfólio respondeu 200; o LinkedIn respondeu 999, seu bloqueio a robôs.
- Contraste da cor creme dos números sobre a cor base de cada marcador, sem considerar a textura: 6,4:1 a 9,0:1 no claro e 8,2:1 a 10,3:1 no escuro.

## Peso

| Medida | Valor | Limite |
| --- | --- | --- |
| Transferido em visita sem cache (1280 e 390, dois temas) | 828 a 853 KB, 22 arquivos | 1,5 MB |
| Segunda visita | cerca de 3 KB | |
| Arquivos referenciados pelo README | 58 arquivos, 2.133.668 bytes | 4 MB |
| Maior arquivo (`assets/rodolfo/footer.gif`, seção antiga) | 326.248 bytes | 500 KB |

## Limitações

- Visualização de arquivo a 360 px (coluna de 294 px): a legenda de "−60%" ocupa três linhas e passa cerca de 11 px abaixo do marcador, ainda ao lado dele.
- O centro da legenda não coincide exatamente com o do marcador: na simulação de perfil, o desvio vai de 2 px acima a 19 px abaixo; na visualização de arquivo, chega a 30 px abaixo.
- As linhas horizontais do GitHub sob o H1 e os H2 permanecem, para preservar a hierarquia.
- No desktop resta uma linha vazia entre o banner e a navegação, reservada à identificação estreita.
- Os seis SVGs `markers/*-narrow.svg` da primeira versão da G7.7.2-B deixaram de ser usados. Continuam no repositório até autorização para remoção.

## Não testado

Leitor de tela, tema do GitHub diferente do tema do sistema, aplicativo do GitHub, aparelhos reais e Safari. Não há declaração de conformidade com a WCAG.

## Fora desta etapa

Estante de projetos (etapa C) e animações não foram iniciadas. A mancha branca da capa do Howler será tratada na etapa C.
