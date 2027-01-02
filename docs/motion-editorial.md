# G7.7.3-B: detalhes editoriais em movimento

Situação: aguarda homologação visual e técnica. Branch `feat/profile-readme-v2`. Comportamento no GitHub medido no commit `b400722`; o commit `cf5ccd7` corrige o fim das candidatas em WebP. **O README não mudou neste lote** e ainda não usa as animações.

Para ver o movimento: [página de homologação](previews/motion-editorial.md). Lá estão cada arte animada, a original, a gravação em repetição e, nas capas, a candidata em WebP.

## O que se move

| Animação | Movimento | Duração | Dimensões | Peso animado / estático |
| --- | --- | --- | --- | --- |
| M04 marcadores (3) | só o cordão balança e para; um depois do outro | 4,6 s | 80×109 (compacto), 230×109 (largo) | 4 a 5 KB / 3 a 4 KB cada |
| M05.1 Mês Certo | a agulha da bússola oscila e estabiliza | 4,6 s | 540×554 (largo) | 102 KB / 68 KB |
| M05.2 Howler | reflexo quente percorre o aro do selo, duas vezes | 4,8 s | 540×518 | 75 KB / 54 KB |
| M05.3 Erilea Map | oito pontos de luz surgem e somem no pergaminho | 4,8 s | 540×518 | 87 KB / 63 KB |
| M05.4 Divino | pulso percorre as ligações da rede, duas vezes | 4,6 s | 540×518 | 87 KB / 62 KB |

Cada capa tem três larguras (720, 1080 e 540 px), como as atuais.

## Como foi feito

- **Formato entregue: SVG com CSS.** Nas capas, o SVG embute o WebP homologado byte a byte e desenha por cima só o que se move. Parado, é idêntico ao original: zero pixels de diferença no repouso e no fim, em Chromium, Firefox e WebKit.
- **Marcadores:** o desenho é o mesmo. O cordão foi dividido no topo para girar, e a emenda muda cerca de 11 pixels.
- **Desenhado por código, não existia na arte:** o reflexo, os pontos de luz e o pulso.
- **Bússola:** a agulha foi recortada da própria capa e o mostrador sob ela foi reconstruído a partir do que há ao lado, no mesmo raio. Ampliada cinco vezes, vê-se um traço fino do contorno antigo perto das pontas durante o movimento.
- Geradores: `scripts/editorial/editorial-motion.mjs` e `editorial-preview.mjs`. Rodar de novo não altera nenhum arquivo nesta máquina.

## Comportamento observado no GitHub

Visualização de arquivo, motores do Playwright (Chromium, Firefox e WebKit). Os três se comportaram igual.

| Situação | Resultado |
| --- | --- |
| Marcadores ao carregar (janela de 1280×800) | tocam e param |
| Capa em SVG vista logo ao carregar | toca |
| Capa em SVG vista depois de mais de 7 s | **já terminou** |
| Candidata em WebP, observada 6 s ou mais depois de aberto o bloco recolhido | ainda toca |

A consequência prática: com SVG, quem rola até a estante quase nunca verá o movimento das capas.

Em 1280, 768, 390 e 360 px, nos temas claro e escuro, não houve rolagem horizontal nem imagem quebrada. O perfil com as animações (posição dos marcadores e deslocamento de layout) só poderá ser medido no lote C.

## Movimento reduzido

| Como foi testado | Regra dentro do SVG | `<picture>` com arte estática |
| --- | --- | --- |
| Chromium, preferência global do navegador | parado | estático |
| Firefox, preferência global do navegador | parado | estático |
| Chromium, Firefox e WebKit, preferência emulada na página | **continua animando** | estático |

A emulação não chega a SVG carregado como imagem, por isso o teste válido é o da preferência global. No WebKit não há como ligá-la: **no Safari a regra dentro do SVG não está verificada.**

## Orçamento

| Medida | Depois do lote A (projeção) | Com o lote B | Meta do lote B | Limite |
| --- | --- | --- | --- | --- |
| Referenciado | 3,54 MB | 3,85 MB (+312 KB) | +350 KB | 4 MB |
| Por visita | 1,22 a 1,31 MB | 1,23 a 1,32 MB (+12 KB) | +150 KB | 1,5 MB |
| Maior arquivo | 489 KB | 489 KB | | 500 KB |

- O referenciado é soma de tamanhos de arquivo.
- Os +12 KB por visita foram medidos na página de homologação, com os SVGs comprimidos pelo GitHub. Sem compressão seriam +106 KB, ainda dentro da meta.
- O total consolidado continua sendo projeção até a integração.
- Sobram cerca de 150 KB referenciados para a integração.

Fora do README, só para revisão: gravações em GIF 1,10 MB e candidatas em WebP 368 KB.

## Comparativo de estratégias para as capas

| Estratégia | Referenciado no lote B | Por visita | É visto ao rolar | Larguras com movimento | Movimento reduzido | Situação |
| --- | --- | --- | --- | --- | --- | --- |
| 1. SVG com regra interna | +312 KB | +12 KB | não | todas | Chromium e Firefox; Safari não verificado | entregue |
| 2. SVG mais `<picture>` estático | cerca de +1,1 MB, total 4,6 MB | +12 KB | não | todas | três motores | estoura o limite |
| 3. WebP só na largura de computador | cerca de +380 KB, total 3,92 MB | cerca de +120 KB no computador, 0 no celular | sim | 1012 px ou mais | três motores | candidata pronta |
| 4. WebP nas três larguras | cerca de +1,1 MB, total 4,6 MB | cerca de +120 KB | sim | todas | três motores | estoura o limite |

As linhas 2 e 4 são estimativas por soma de tamanhos; não foram geradas. Na comparação visual, SVG e WebP desenham o mesmo movimento; o WebP recomprime os trechos que mudam.

Para os marcadores, o SVG basta: estão no alto da página e pesam quase nada. Um marcador em WebP, medido na prova G7.7.1 com quadros inteiros, pesava 250 KB por tema.

## Decisões para a direção

1. **Capas: SVG (1) ou WebP no computador (3)?** Recomendo a 3. A proposta do lote é que o movimento seja descoberto pelo visitante, e com SVG ele termina antes. O custo: as capas ficam paradas abaixo de 1012 px, o referenciado passa a meta do lote em cerca de 30 KB (dentro do limite global) e a margem para a integração cai para cerca de 80 KB. Nada disso foi aplicado sem a sua autorização.
2. **Se ficar o SVG:** aceitar o Safari sem verificação de movimento reduzido nas capas.
3. **Marcadores no Safari:** acrescentar a eles o `<picture>` estático custa cerca de 55 KB referenciados e cobre os três motores. Recomendo fazer no lote C.

## Testes

40 testes passando: os 33 anteriores e 7 novos. Os novos cobrem animação finita de até 5 s, regra de movimento reduzido, arte embutida byte a byte, repouso igual ao homologado, limite de 350 KB, reprodução pelo gerador e fim das candidatas em WebP na arte original.

Durante a revisão, as candidatas em WebP terminavam um instante antes do fim do movimento (a agulha ficava sobreposta). Corrigido em `cf5ccd7`, com teste.

## Não testado

Safari e aparelhos reais, aplicativo do GitHub, leitor de tela, repetição ao voltar para a página com a imagem em cache, tema do GitHub diferente do tema do sistema e o perfil com as animações.
