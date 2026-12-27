# Guia de Contribuição — Fachwortschatz

**Idioma / Language:** Português · [English](CONTRIBUTING.en.md)

Obrigado pelo interesse em contribuir com o **Fachwortschatz**. Este projeto combina engenharia de software open-source com curadoria editorial rigorosa: tanto código quanto conhecimento técnico passam pelos mesmos critérios de precisão e verificabilidade.

Ao participar deste repositório, você concorda em seguir o [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

---

## 1. Como Rodar Localmente

### Pré-requisitos

- Node.js 20+
- pnpm 9+

Não há banco de dados: o conteúdo é lido direto dos arquivos do repositório.

### Setup

```bash
pnpm install
pnpm dev
```

### Validação antes de abrir um PR

Sempre execute os checks abaixo antes de enviar alterações (o CI roda os mesmos em cada pull request):

```bash
pnpm corpus:check
pnpm typecheck
pnpm lint
pnpm build
```

---

## 2. Padrões de Código e Arquitetura

Antes de modificar a aplicação, consulte:
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — separação em camadas (`app`, `domain`, `content`, `services`, `store`, `components`).
- [`docs/STYLEGUIDE.md`](docs/STYLEGUIDE.md) — sistema de tokens, tipografia, acessibilidade e regras anti-AI-slop.

Diretrizes principais:

- **TypeScript estrito:** evite `any`, cast inseguro ou supressões sem justificativa técnica.
- **Fronteiras de camada:** a leitura do corpus permanece em `src/content/repositories/`, regras de domínio e schemas Zod em `src/domain/`, casos de uso em `src/services/` e validação obrigatória em todos os Route Handlers (`src/app/api/`).
- **UI consistente com o Styleguide:**
  - Não utilize gradientes decorativos roxo/ciano/indigo, glow orbs ou glassmorphism decorativo.
  - Não adicione emojis na interface — use ícones vetoriais de `lucide-react`.
  - Mantenha contraste WCAG 2.1 AA, navegação completa por teclado, foco visível (`:focus-visible`) e suporte a `prefers-reduced-motion`.
- **Commits claros:** prefira mensagens curtas e descritivas no imperativo (ex.: `feat(content): add BVH spatial acceleration concept`, `fix(graph): prevent label overlap on high DPI`).

---

## 3. Diretrizes Editoriais para Novos Conceitos

A credibilidade do Fachwortschatz depende de rigor técnico. Qualquer novo conceito, seja por pull request em `src/content/data/` ou proposto em uma issue, deve obedecer às regras abaixo.

### Regras Inegociáveis

1. **Nunca invente termos, bibliotecas ou referências.** Todo conceito deve corresponder a um algoritmo, técnica, fenômeno físico, método matemático, estrutura de dados, padrão arquitetural ou tecnologia real e documentada.
2. **Referências verificáveis obrigatórias.** Inclua ao menos uma fonte primária ou de alta autoridade com URL real e acessível:
   - Documentação oficial (`docs`) — ex.: MDN, W3C, Khronos, Three.js Docs, WebGPU Spec.
   - Artigos científicos e livros clássicos (`paper`) — ex.: ACM SIGGRAPH, IEEE, arXiv, DOI oficial.
   - Artigos técnicos de referência (`article`) ou repositórios canônicos (`repo`).
   - Evite links quebrados, agregadores genéricos de conteúdo ou blogs superficiais.
3. **Sem definições genéricas ou superficiais.** Explique o modelo mental real, invariantes, hipóteses matemáticas/físicas, complexidade assintótica (quando aplicável), limitações concretas e cenários em que a técnica **não** deve ser usada.
4. **Convenção bilíngue:**
   - `name`: nome técnico consagrado em inglês (ex.: `Signed Distance Field`, `Bounding Volume Hierarchy`).
   - `ptName`: equivalente técnico natural em PT-BR (ex.: `Campo de Distância Assinada`, `Hierarquia de Volumes Envolventes`).
   - `slug`: kebab-case minúsculo sem acentos (`/^[a-z0-9]+(?:-[a-z0-9]+)*$/`).
5. **Instruções para IA realmente úteis:**
   - `aiBasicPrompt` e `aiAdvancedPrompt` devem especificar entradas, saídas, parâmetros e critérios verificáveis.
   - `aiCaveats` deve apontar erros concretos que modelos de IA costumam introduzir (ex.: convenção de espaço de coordenadas, vazamento de buffers, instabilidade numérica em integradores).
6. **Conexões no Knowledge Graph:** sempre que possível, conecte o conceito a pré-requisitos (`prerequisite`), técnicas complementares (`complementary`), combinações usuais (`used_with`) ou alternativas (`alternative`).

### Taxonomia Oficial

- **Tipos (`conceptType`):** `algoritmo`, `tecnica`, `fenomeno_fisico`, `tecnologia`, `padrao_arquitetural`, `metodo_matematico`, `estrutura_dados`, `ferramenta`.
- **Complexidade (`complexity`):** `basico`, `intermediario`, `avancado`.
- **Status editorial (`editorialStatus`):**
  - `rascunho`: estrutura inicial incompleta.
  - `em_validacao`: conteúdo preenchido aguardando revisão técnica e checagem de links.
  - `verificado`: conteúdo e referências validados tecnicamente.
  - `publicado`: entrada completa (idealmente >= 90% em `src/domain/completeness.ts`) pronta para produção.
- **Tipos de relação (`relationType`):** `prerequisite`, `used_with`, `complementary`, `alternative`, `related`.
- **Categorias (`categorySlug`):**
  `geometria-matematica-3d`, `geracao-procedural`, `shaders-materiais`, `iluminacao-renderizacao`, `fisica-simulacoes`, `particulas-fluidos`, `animacao-comportamento`, `performance-gpu`, `ia-agentes`, `materiais-assets-pbr`, `audio-espacial`, `arquitetura-software`, `threejs-web-3d`, `matematica-transversal`.

---

## 4. Como Adicionar ou Corrigir um Conceito

Todo o conteúdo é versionado no Git. Não existe painel de edição nem importação: a contribuição é um pull request que altera os arquivos abaixo, e o mantenedor revisa e publica.

| O que | Onde |
|---|---|
| Conceito (PT-BR) | `src/content/data/concepts-part*.ts`: acrescente um objeto `SeedConcept` ao último arquivo (ou crie `concepts-partN.ts` e registre-o em `src/content/data/index.ts`) |
| Tradução do conceito (EN) | `src/i18n/content-en/concepts-en-part*.ts`, com a mesma chave `slug` |
| Tema na Biblioteca | `src/content/data/themes.ts`: acrescente o slug ao tema em que a pessoa procuraria o conceito (obrigatório) |
| Imagem (opcional) | `public/tecnicas/<slug>.webp` ou `.svg`, 600×240, registrada em `src/content/data/concept-images.ts` |
| Relações do grafo | `src/content/data/relations*.ts` (`sourceSlug`, `targetSlug`, `relationType`, `description`) |
| Tradução das relações (EN) | `src/i18n/content-en/relations-en*.ts`, chave `source::relationType::target` |
| Categorias | `src/content/data/categories.ts` (a taxonomia é fechada; proponha mudanças em uma issue antes) |

Regras práticas:

- O formato exato de cada campo está em `src/content/data/types.ts` (`SeedConcept`, `SeedRelation`). Use um conceito existente como modelo.
- O texto principal é em PT-BR e o inglês é uma camada aplicada por cima; os dois são obrigatórios.
- `slug` em minúsculas com hífens, único no corpus. As tags são texto livre em PT-BR; reutilize as existentes sempre que fizer sentido.
- Em `prerequisite`, `sourceSlug` é o conhecimento prévio de `targetSlug`.
- Não preencha `masteryStatus` nem `isFavorite`: o estado de aprendizado é pessoal de cada visitante e fica no navegador.
- `pnpm corpus:check` acusa slug duplicado, categoria inexistente, relação apontando para conceito que não existe e tradução EN faltando, conceito sem tema e imagem registrada que não existe.

---

## 5. Regras para Pull Requests

Toda mudança, de conteúdo ou de código, entra por pull request. O mantenedor revisa e faz o merge; ninguém faz push direto na `main`.

### Fluxo

1. Faça um fork do repositório e crie um branch a partir da `main` com um nome descritivo: `content/<slug-do-conceito>`, `fix/<assunto>` ou `feat/<assunto>`.
2. Faça a mudança e rode os checks locais (seção 1).
3. Abra o pull request contra a `main` e preencha o modelo que aparece na descrição.
4. Aguarde o CI e a revisão. Pedidos de ajuste são respondidos com novos commits no mesmo branch.

### O que um PR precisa ter

- **Um assunto por PR.** Um conceito novo (com suas relações e traduções) é um PR. Correção de código é outro. PRs que misturam assuntos são devolvidos para divisão.
- **Conteúdo sempre nos dois idiomas.** Todo conceito ou relação nova precisa do texto em PT-BR e da tradução em inglês no mesmo PR. O `pnpm corpus:check` falha se faltar.
- **Referências reais.** Ao menos uma fonte primária por conceito, com URL que abre. Marque `verified: true` só para o que você conferiu.
- **Exemplo de código executado.** Se o conceito tem `codeExample`, rode-o antes de enviar e diga na descrição como rodou.
- **CI verde.** O workflow roda `corpus:check`, `typecheck`, `lint` e `build`. PR com CI vermelho não é revisado.
- **Descrição que explica o porquê.** O que muda, por que, como testar, e a issue relacionada quando existir. Para mudança visual, anexe captura de tela (desktop e mobile).
- **Título no padrão de commits:** `tipo(escopo): descrição` no imperativo, em inglês ou português. Tipos usados: `content`, `feat`, `fix`, `refactor`, `docs`, `chore`. Exemplo: `content(shaders): add subsurface scattering concept`.

### O que não entra

- Conteúdo gerado por IA sem revisão humana, termos ou bibliotecas inventados e referências que não existem.
- Texto copiado de fontes com licença incompatível com a MIT. Explique com as suas palavras e cite a fonte.
- Novas dependências sem justificativa na descrição do PR.
- Mudanças na taxonomia (categorias, tipos, status) sem issue aprovada antes.
- Dados pessoais: `masteryStatus` e `isFavorite` não devem ser preenchidos nos arquivos de dados.
- Reformatação em massa ou renomeação de arquivos junto com outra mudança.

### Revisão e merge

- O mantenedor confere precisão técnica, referências, tradução e aderência ao `docs/STYLEGUIDE.md`.
- O merge é feito por squash, então o histórico do seu branch não precisa estar limpo.
- Ao contribuir, você concorda que o seu conteúdo e código são publicados sob a licença [MIT](LICENSE) do projeto.

### Checklist

- [ ] `pnpm corpus:check`, `pnpm typecheck`, `pnpm lint` e `pnpm build` passam sem erros.
- [ ] O PR trata de um único assunto e o título segue `tipo(escopo): descrição`.
- [ ] Novos conceitos possuem `slug` único, categoria válida, tradução EN e ao menos uma referência real verificada.
- [ ] Novas relações têm descrição em PT-BR e tradução EN.
- [ ] Exemplos de código foram executados e revisados quanto à coerência técnica.
- [ ] Alterações de UI respeitam `docs/STYLEGUIDE.md` (sem emojis, sem gradientes genéricos, contraste adequado e navegação por teclado) e têm captura de tela.
- [ ] A descrição explica o **porquê** da mudança, como testar e referencia issues relacionadas (quando existirem).
