# G7.7.1: relatório da prova de viabilidade

## Resumo executivo

A identidade editorial **pode** ser reproduzida no GitHub para título, marcador, ornamentos, tipografia e temas. **Não pode** ser reproduzida por inteiro na estante: não encontrei forma de ter ao mesmo tempo grade 2×2, texto nativo e ausência de bordas cinzas. Essa escolha é da direção criativa (ver "Decisões necessárias").

## Estado inicial do repositório

Branch `feat/profile-readme-v2`, SHA `336f4ac12375f3775cf6cd7e13c13f1b4bf4f6bc`, árvore limpa, CI verde, PR #1 aberto em draft. `main` em `c5d66ca`.

## Implementação

Branch `feat/profile-readme-g77-poc`. Nada em `README.md`, `assets/`, `main` ou no PR #1 mudou.

| Arquivo | Papel |
| --- | --- |
| `scripts/g77/type.mjs` | tipografia em curvas, granulação determinística, ornamentos |
| `scripts/g77/generate.mjs` | componentes SVG e páginas, a partir de `scripts/data.mjs` |
| `scripts/g77/generate-motion.mjs` | GIF, WebP animado e APNG |
| `tests/g77.test.mjs` | testes da prova |
| `prototypes/g77/` | [prova](README.md), [alternativas](alternatives.md), [movimento](motion.md), assets, [licenças](LICENSES.md) e este relatório |
| `.github/workflows/validate.yml` | CI também nesta branch |
| `package.json`, `package-lock.json` | três pacotes de fonte, só para desenvolvimento |

Para reproduzir: `npm ci`, `node scripts/g77/generate.mjs`, `node scripts/g77/generate-motion.mjs`, `node --test`.

## Decisões técnicas

- **Fontes (D01):** convertidas em curvas, sem depender do visitante nem de fonte remota. Usei as versões 5 do Fontsource, porque as 6 só trazem WOFF2, que o conversor não lê. Texto corrido continua na fonte do GitHub.
- **Superfícies (D02):** fundo transparente; granulação com semente fixa, visível só dentro das letras e do marcador.
- **Temas:** `picture` com `prefers-color-scheme`; versão estreita do título até 600 px.
- **Âncoras:** título em imagem gera âncora inútil (`#`, `#-1`). Um `<a name="bookshelf">` antes do título resolve (testado).
- **Contraste:** o dourado envelhecido dava 3,6:1 no rótulo "VOL." claro; escureci só o dourado de texto para 5,3:1.

## Alternativas de composição (POC-04)

A API de Markdown do GitHub remove `caption` e `figure`, e `style` e `class` não existem. Para flutuar um bloco com texto nativo resta `<table><td>`, que sempre tem borda.

| | Alternativa | 2×2 no desktop | Mobile | Sem bordas | Texto junto do projeto | Observação |
| --- | --- | --- | --- | --- | --- | --- |
| A | Tabelas flutuantes (na prova) | sim, a partir de 670 px de coluna | 1 coluna | **não** | sim | exige quebras de linha fixas; alturas desiguais; sobram cerca de 190 px à direita |
| B | Imagens em linha | só as imagens | empilha | sim | **não** | o texto se desliga da capa |
| C | Editorial, um volume por linha | **não** | 1 coluna | sim | sim | texto contínuo e pesquisável; capa grande no celular |
| D | Uma tabela de duas colunas | sim | **não empilha** | não | sim | ilegível a 360 px |

Uma quinta saída, o card inteiro como imagem, foi a da G7.6 e tira o texto pesquisável.

## Resultados por componente

| Componente | Resultado |
| --- | --- |
| Título | Fiel em claro, escuro e celular; 760×112 no desktop, 278×114 a 360 px. O traço cinza sob o `h2` é do GitHub; com `h3` ele some. |
| Marcador | Fiel; 240×340 em todas as larguras. A descrição quebra em três linhas. |
| Mês Certo e Howler | Capa original, links nativos, captura expansível e prateleira funcionam. A capa do `howler` mantém a mancha branca já registrada. |

## Movimento (POC-02 e investigação)

Só o cordão se move. Arquivos servidos por `raw.githubusercontent.com` com CSP `default-src 'none'; style-src 'unsafe-inline'; sandbox`; caminhos relativos não passam pelo proxy de imagens de terceiros.

| Formato | Tamanho por tema | Toca e para sozinho | Movimento reduzido (via `picture`) | Ainda se move ao rolar até ele após 7 s |
| --- | --- | --- | --- | --- |
| SVG com CSS | 41 KB | Chromium, Firefox, WebKit | sim | não, em nenhum |
| GIF | 1.085 KB (acima do limite) | os três | sim | Chromium e WebKit |
| WebP animado | 250 KB | os três | sim | Chromium e WebKit |
| APNG | 709 KB (acima do limite) | os três | sim | Chromium e WebKit |

Durações: 4,5 s no SVG, 3 s nos demais. Não há como oferecer botão de pausa no README, por isso todas são finitas. **Recomendo WebP animado**: menor dos formatos que esperam o leitor no Chromium e no WebKit, com transparência completa. No Firefox a animação pode terminar antes de ser vista.

## Matriz de homologação

Renderização real no GitHub (visualização do arquivo) e simulação do perfil (o mesmo HTML dentro da página de perfil). Chromium, 2×.

| Viewport | Coluna arquivo / perfil | Estante no arquivo | Estante no perfil | Claro | Escuro |
| --- | --- | --- | --- | --- | --- |
| 1280 | 861 / 846 | 2 colunas | 2 colunas | ok | ok |
| 768 | 670 / 398 | 2 colunas | **1 coluna** | ok | ok |
| 390 | 324 / 308 | 1 coluna | 1 coluna | ok | ok |
| 360 | 294 / 278 | 1 coluna | 1 coluna | ok | ok |

Nos 16 casos, recolhidos e com capturas abertas no perfil: sem rolagem horizontal, sem imagem quebrada, sem tabela com rolagem própria.

**Não testado:** tema do GitHub diferente do tema do sistema (forcei os atributos da página sem efeito, o que não prova nada sem uma conta logada), aplicativo do GitHub, aparelhos reais, leitor de tela. O perfil publicado só existe depois de um merge.

## Acessibilidade

- Imagens com texto têm `alt` com o mesmo conteúdo; o título em imagem é o próprio `h2`, sem repetição para leitor de tela (não testado com um).
- Teclado: links e botões de captura em ordem de leitura; as paradas extras são os links permanentes do GitHub.
- Busca (Ctrl+F): encontra descrições e tecnologias. **Não encontra** os nomes dos projetos nem "70%" (são desenhos), nem frases que atravessam uma quebra fixa na alternativa A.
- Contraste, calculado: claro sobre branco 5,3:1 a 11,4:1; escuro sobre `#0d1117` 9,3:1 a 14,4:1; marcador 9,0:1 e 10,3:1.
- Não declaro conformidade WCAG.

## Desempenho e orçamento

| Medida | KB |
| --- | --- |
| README principal hoje (48 arquivos referenciados) | 2.028 de 2.048 |
| Prova: referenciado (16 arquivos, dois temas) | 537 |
| Prova: transferido por visita, 1280 / 390 | 345 / 325 (vetores 117 / 97, capas 165, capturas 62) |
| Fontes | 0 arquivos; as curvas somam cerca de 14 KB no título e 8 a 12 KB nos demais |
| Granulação | cerca de 70% do título (42 de 59 KB) e 60% do marcador |
| WebP animado do marcador | 250 por tema |

Projeção do README completo, **estimativa**: banners 408, capas 311, capturas 138, gatos cerca de 150, títulos das seções cerca de 800, marcadores 250, volumes 70, o que já dá cerca de 2,1 MB **antes das animações**. Reduzir a granulação à metade economizaria cerca de 250 KB. As animações do D07 não cabem no limite atual.

**Proposta, não aplicada:** manter 500 KB por arquivo; trocar "2 MB referenciados" por "1,5 MB transferidos por visita" e um teto de 4 MB referenciados.

## Testes e CI

`node --test`: 20 passam (12 anteriores e 8 da prova). `node scripts/validate-readme.mjs`: `README ok`. CI verde na branch. A granulação e as curvas são determinísticas e conferidas byte a byte; os rasters de animação ficam versionados, sem essa conferência. Nenhum teste anterior foi alterado.

## Evidências

Fora do repositório, em `portfolio/raabesmps-capturas/g77/`: `perfil-titulo-*`, `perfil-marcador-*`, `perfil-estante-*` e `perfil-expandido-*` nos oito cenários, `alternativas-*` e `movimento.png`.

## Limitações e riscos

- A estante depende de uma decisão artística.
- O GitHub pode mudar o sanitizador ou o CSS sem aviso.
- Cada título em imagem precisa de âncora manual e não é pesquisável.
- O texto público atual do rodapé ainda cita o nome do gato; o D08 pede para retirar na reconstrução. Não alterei nesta rodada.

## Critérios de aceite

| Critério | Situação |
| --- | --- |
| README principal preservado | ok |
| Título, marcador e Mês Certo funcionais | ok |
| Duas colunas comprovadas ou limitações documentadas | ok, com as ressalvas da alternativa A |
| Alternativa mobile validada | ok em viewport simulado |
| Claro e escuro | ok |
| Fontes previsíveis | ok |
| Links funcionais | ok (4 de 4 respondem 200) |
| Conteúdo acessível | parcial: leitor de tela não testado; nomes não pesquisáveis |
| Animação avaliada | ok |
| Orçamento documentado | ok |
| Oito cenários | ok, com os itens "não testado" acima |
| Testes anteriores passando | ok |
| Sem merge ou publicação | ok |

## Decisões necessárias

1. **Estante:** A (mantém o 2×2, com bordas) ou C (sem bordas, um volume por linha)? Recomendo **C**: preserva a identidade do D02, o texto fica contínuo e é idêntica em todas as larguras. Ela substitui o 2×2 do D05 e por isso não foi adotada.
2. **Nomes dos projetos e títulos:** em Fraunces (desenho) ou em texto nativo (pesquisável, com âncora automática)?
3. **Animação:** WebP animado, aceitando que no Firefox pode passar despercebida?
4. **Orçamento:** aceitar a proposta acima, ou cortar animações e granulação?

## Recomendação

Decidir os quatro itens antes de qualquer fundação editorial. A etapa seguinte não foi iniciada.
