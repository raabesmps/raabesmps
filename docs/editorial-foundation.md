# G7.7.2-A: fundação editorial

Entregue para homologação. O `README.md` do perfil não mudou: o PR #1 continua mostrando a composição da G7.6, e a fundação é vista em [`previews/foundation.md`](previews/foundation.md).

## O que foi construído

- Seis títulos em Fraunces, com claro, escuro e versão estreita (até 600 px).
- Divisor botânico, traço manuscrito e prateleira, nos dois temas.
- Tokens, textos e âncoras centralizados; geração determinística.
- Registro e teste das licenças das fontes (`licenses.md`).
- Limites do D11.4 no validador: 500.000 bytes por arquivo e 4.000.000 referenciados.

Da prova vieram apenas as três dependências de fonte, com as mesmas versões, e a técnica de curvas. O workflow da CI não mudou.

## Decisões técnicas

- **Granulação:** um padrão de 48 px repetido, no lugar de milhares de traços. O título da Bookshelf caiu de 59 KB para 13,8 KB.
- **Nível dos títulos:** `h2`, para manter a hierarquia. O GitHub desenha um traço cinza sob ele; a página de prova mostra o mesmo título como `h3`, sem o traço.
- **Âncoras:** `<a name>` antes de cada título.
- **Quebra no celular:** depois da vírgula quando há; senão, em duas linhas de largura parecida.
- **Fontes:** só Fraunces é desenhada por enquanto. Source Sans 3 e JetBrains Mono estão instaladas e entram quando houver componente que as use. O texto em Markdown usa a fonte do GitHub e não pode ser trocado.

## Validação no GitHub

Chromium e Firefox, claro e escuro, 1280, 768, 390 e 360 px, na visualização do arquivo (colunas de 861, 670, 324 e 294 px) e na simulação do perfil (846, 398, 308 e 278 px). Nos 32 casos: sem rolagem horizontal, sem imagem cortada ou quebrada, variante certa de tema e largura.

- **Âncoras:** as seis levam ao título. Enter no link funciona.
- **Teclado:** os links seguem a ordem de leitura; as paradas extras são os links permanentes do GitHub.
- **Árvore de acessibilidade (Chromium):** os seis aparecem como título de nível 2, com o texto correto e sem repetição.
- **Contraste da tinta dos títulos:** 11,4:1 no claro e 14,4:1 no escuro, conferido por teste.
- **Testes:** `node --test` e `scripts/validate-readme.mjs`, verdes na CI.

Não testado: leitor de tela, tema do GitHub diferente do tema do sistema, aplicativo do GitHub, aparelhos reais e Safari.

## Orçamento

Bytes medidos no fio, com a compressão do GitHub.

| Medida | Valor | Limite |
| --- | --- | --- |
| Página de prova, cache frio (9 arquivos) | 25.538 B | 50 KB sugeridos para títulos e ornamentos |
| Página de prova, cache quente | cerca de 1.400 B | |
| Arquivos da fundação no repositório (32) | 297.472 B (títulos 289.516, ornamentos 7.956) | |
| Maior arquivo | 13.815 B | 500.000 B |
| README atual do perfil, cache frio | 820.985 a 844.466 B | 1.500.000 B |
| README atual, cache quente | cerca de 2.900 B | |
| README atual, referenciado (48 arquivos) | 2.076.356 B | 4.000.000 B |

Os screenshots recolhidos já são baixados na primeira visita, então abri-los não transfere nada a mais; eles estão dentro do número de cache frio.

Correção dos relatórios anteriores: os 0,96 MB por visita informados na G7.6 contavam o tamanho descomprimido. No fio são cerca de 0,84 MB.

## Limitações

- Os títulos são desenhos: a busca do navegador não os encontra no lugar (encontra os links que repetem o texto, quando existem).
- Ornamentos e prateleira têm `alt` vazio e não são anunciados.
- O tema escuro escolhido dentro do GitHub pode não valer para as variantes estreitas, que combinam duas condições.

## Perguntas para os próximos incrementos

- **G7.7.2-B e C:** o D11.2 pede nomes de projetos e valores de métricas pesquisáveis, sem repetir visualmente o que o desenho já diz. Proposta: nos projetos, o volume ilustrado traz o título e o nome aparece em texto nos links ("Visit Mês Certo") ou, no Divino, na frase "Divino is a private project"; nas métricas, o marcador traz só o ornamento e o número fica em texto nativo logo abaixo. A segunda parte muda o D04, então precisa de decisão.
- **Nível dos títulos:** manter `h2` com o traço do GitHub, ou `h3` sem ele?

## Pendências

Homologação visual. A G7.7.2-B não foi iniciada.
