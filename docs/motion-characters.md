# G7.7.3-A: personagens em movimento

Situação: aguarda aprovação visual. Animações medidas no commit `bc7217e`, branch `feat/profile-readme-v2`. **O README ainda não usa as animações** (a integração é o lote C).

Para ver o movimento: [página de prova](previews/motion-characters.md). Cada animação toca uma vez; recarregue para rever. Lá também estão as gravações em GIF (em repetição) e as versões estáticas.

## Paridade entre inglês e português (já no README)

- "— Raabe" no fim da apresentação em português.
- "Volumes favoritos" no lugar de "Tecnologias principais".
- Sem mudança: "Vamos construir algo interessante.", o bilhete em texto nativo e os contatos sem ícones.

## O que se move

| Animação | Movimento | Duração | Dimensões | Animado | Estático |
| --- | --- | --- | --- | --- | --- |
| M01 banner claro | o gato se espreguiça (sobe, sustenta, solta), balança a cauda; folhas à esquerda; luz da janela; cursor | 4,8 s | 2048×380 | 489 KB | 218 KB |
| M02 banner escuro | duas respirações; luz da luminária; reflexo na janela; cursor | 4,8 s | 2048×386 | 409 KB | 199 KB |
| M03 gato curioso, claro | três piscadas e movimento da orelha direita | 4,6 s | 680×332 | 58 KB | 27 KB |
| M03 gato curioso, escuro | igual | 4,6 s | 680×332 | 58 KB | 27 KB |
| M06 gato da biblioteca, pequeno | respiração, orelha e três "z" | 4,8 s | 720×236 | 137 KB | 20 KB |
| M06, médio | igual | 4,8 s | 1080×236 | 138 KB | 20 KB |
| M06, largo | igual | 4,8 s | 380×236 | 135 KB | 20 KB |
| M07 gato do colofão | a cauda balança duas vezes | 4,0 s | 360×220 | 135 KB | 14 KB |

Formato: WebP animado, uma reprodução. Os livros e o carimbo de pata ficam parados.

## Como foi feito

- O movimento é um deslocamento suave dos próprios pixels da arte homologada. Nada foi recortado em camadas nem reinterpretado.
- Elementos desenhados por código, que não existiam na arte: as pálpebras fechadas do gato curioso (com o preenchimento do pelo em volta), o cursor e os "z" da biblioteca.
- Nos banners, na biblioteca e no colofão, o primeiro quadro é o arquivo estático original, byte a byte, e a versão estática é o próprio arquivo homologado.
- No gato curioso, a versão estática continua sendo o SVG. A animada é uma composição raster com o dobro da resolução.
- O último quadro volta à pose inicial. Sobra o resíduo da recompressão: diferença média de 0,07 a 0,50 em 255 (máxima pontual de 47, no banner claro).
- Gerador: `scripts/editorial/motion.mjs`. Gravações: `recordings.mjs`. Página de prova: `motion-preview.mjs`.

## Não foi feito, para decisão da direção

1. **Piscada do gato do colofão.** Na arte original ele já está de olhos fechados. Piscar exigiria desenhar olhos abertos, o que seria uma nova interpretação. Proposta: manter só a cauda.
2. **Inclinação da cabeça do gato curioso.** As patas estão na frente da cabeça e não há camadas separadas: inclinar deformaria o desenho. Ficaram a piscada e a orelha.
3. **Orçamento para o lote B** (ver abaixo).

## Comportamento observado no GitHub

Página de prova, visualização de arquivo, motores do Playwright: Chromium 161, Firefox 162 e WebKit 27.2.

| Situação | Chromium | WebKit | Firefox |
| --- | --- | --- | --- |
| Banner ao carregar | toca e para | toca e para | toca e para |
| Gato curioso visto depois de mais de 6 s | ainda toca | ainda toca | já tinha terminado |
| Gato da biblioteca visto depois | ainda toca | ainda toca | já tinha terminado |
| Gato do colofão visto depois (o mais distante) | ainda toca | ainda toca | ainda tocou |

No Firefox, portanto, depende da distância até a imagem. O GitHub não permite disparar a animação pela rolagem, e nada aqui promete isso.

Com "reduzir movimento" ativo, os três motores receberam os arquivos estáticos, nos temas claro e escuro. Em 1280, 768, 390 e 360 px não houve rolagem horizontal nem imagem quebrada, e cada imagem ocupou o mesmo tamanho com e sem movimento.

## Orçamento projetado para a integração

Calculado pelo tamanho dos arquivos; a transferência real só pode ser medida depois da integração.

| Medida | Hoje | Com o lote A | Limite |
| --- | --- | --- | --- |
| Maior arquivo | 218 KB | 489 KB | 500 KB |
| Por visita | 0,74–0,77 MB | cerca de 1,22–1,31 MB | 1,5 MB |
| Referenciado | 1,98 MB | 3,54 MB | 4 MB |

Sobram cerca de 0,19 MB por visita e 0,46 MB referenciados para os marcadores e as capas do lote B. É pouco: as animações do lote B talvez não caibam todas. Se não couberem, apresento alternativas antes de reduzir qualidade ou cortar movimento.

## Testes

33 testes passando (29 anteriores e 4 para as animações): uma reprodução, no máximo 5 s, nenhum quadro abaixo de 20 ms, até 500 KB, dimensões iguais às da versão estática, primeiro quadro igual ao original e retorno à pose inicial.

## Não testado

Safari e aparelhos reais (o WebKit do Playwright não é o Safari), aplicativo do GitHub, leitor de tela, repetição ao voltar para a página com a imagem em cache, tema do GitHub diferente do tema do sistema, e o perfil com as animações (lote C).
