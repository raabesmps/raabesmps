# G7.7.2-E: colofão editorial

Situação: aguarda homologação da direção criativa. README medido no commit `c13eda1`; o commit seguinte, `8e16981`, altera só a página de prova do bilhete. Branch `feat/profile-readme-v2`.

## O que mudou

- **Behind the code:** título em Fraunces (H2), as cinco práticas em lista nativa e um traço ornamental. "More projects" não mudou.
- **Contato:** título "Let’s build something interesting." em Fraunces (H2) e os links nativos Portfolio, LinkedIn e o endereço de e-mail. Os ícones antigos saíram.
- **A note from my cat:** topo de papel rasgado com o título (H3), texto nativo, carimbo de pata independente, "Approved by the cat.", base do papel e o gato sentado.
- **Rodapé antigo removido:** o GIF, a linha decorativa e a frase que citava o nome do gato. O gato sentado agora é estático.
- **"Amazon SQS"** na biblioteca em inglês, sem mudança visual além do texto.

## Decisões técnicas

- O GitHub não permite texto nativo sobre fundo de papel. O bilhete usa o papel no topo e na base, com o texto no meio. A alternativa, a folha inteira desenhada (texto só no `alt`, sem busca), está em `docs/previews/colophon-layouts.md`.
- O título do bilhete é H3: H2 desenharia uma linha no meio do papel.
- A chamada de contato é longa e usa corpo menor no título (35 px em vez de 42). Os demais títulos não mudaram.
- Arte do gato: a ilustração original, com o borrão creme do chão removido (2.592 pixels). Arquivo em `assets/editorial/closing/cat.webp`; o original não mudou.
- Gato, carimbo, topo e base do papel são arquivos separados, para a etapa de animações.

## Paridade entre inglês e português

Acrescentado à versão em português: "Vamos construir algo interessante." (tradução da chamada, a confirmar), o bilhete do gato com o texto aprovado, "Projeto pessoal e privado, sem demonstração ou repositório público." no Divino, e a ordem "GitLab CI/CD, GitHub Actions" igual à do inglês.

Diferenças que permanecem:

- A versão em português não tem a assinatura "— Raabe".
- Usa "Tecnologias principais" onde o inglês diz "Favorite volumes", e "Projetos selecionados — A estante da desenvolvedora" onde o inglês diz só "The Developer’s Bookshelf".
- É texto corrido, sem ilustrações, como antes.

## Validação

No GitHub real (visualização de arquivo, enviada antes a um branch temporário) e no perfil simulado (o mesmo HTML inserido na página de perfil). Chromium e Firefox, claro e escuro, 1280, 768, 390 e 360 px.

- Sem rolagem horizontal, imagem além da coluna, imagem quebrada ou tabela.
- Papel, carimbo e gato centralizados.
- Impacto, estante, biblioteca e "Behind the code" começam na mesma posição vertical antes e depois (1280 e 390, dois temas).
- Chromium: a busca encontra os textos testados das práticas, do contato e do bilhete; com a versão em português aberta, também os textos novos.
- Teclado (Chromium): "More projects" abre e seus seis links são alcançados; "Ler em português" abre; os três links de contato são alcançados. Âncoras `#behind-the-code` e `#contact` funcionam.
- Links: 200, exceto o LinkedIn, que responde 999 (bloqueio a robôs).
- `node --test`: 28 de 28. `validate-readme.mjs`: aprovado.

## Altura (perfil simulado, Chromium)

| Largura | Colofão antes | Colofão depois |
| --- | --- | --- |
| 1280 | 597 px | 1078 px |
| 390 | 681 px | 1144 px |

## Peso

| Medida | Antes (`97ee08a`) | Depois |
| --- | --- | --- |
| Visita completa sem cache | 1,05 a 1,07 MB, 34 arquivos | 0,74 a 0,77 MB, 35 arquivos |
| Arquivos referenciados | 2.192.517 bytes | 1.975.602 bytes, 82 arquivos |
| Maior arquivo | 326.248 bytes | 218.314 bytes (`assets/banners/hero-light.webp`) |

O colofão acrescenta cerca de 27 KB (meta de 100 KB). A saída do GIF antigo retira cerca de 327 KB.

## Assets

- Novos em `assets/editorial/closing`: `cat.webp` (13,9 KB), `note-head.svg` (8 KB), `note-foot.svg` e `paw-stamp.svg` (menos de 1 KB cada).
- Novos em `assets/editorial/titles`: `contact-*.svg`.
- Deixaram de ser referenciados e continuam no repositório: `assets/rodolfo/footer.gif` e `footer.webp`, `assets/decorations/ledge.svg`, `assets/icons/portfolio.svg`, `linkedin.svg` e `email.svg`.

## Não testado

Leitor de tela, Safari, aplicativo do GitHub, aparelhos reais e tema do GitHub diferente do tema do sistema. Não há declaração de conformidade com a WCAG.

## Fora desta etapa

Animações e publicação não foram iniciadas.
