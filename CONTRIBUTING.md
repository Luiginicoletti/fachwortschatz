# Guia de Contribuição — Fachwortschatz

Obrigado pelo interesse em contribuir com o **Fachwortschatz**. Este projeto combina engenharia de software open-source com curadoria editorial rigorosa: tanto código quanto conhecimento técnico passam pelos mesmos critérios de precisão e verificabilidade.

Ao participar deste repositório, você concorda em seguir o [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

---

## 1. Como Rodar Localmente

### Pré-requisitos

- Node.js 20+
- pnpm 9+
- PostgreSQL 16 (via Docker Compose ou instalação local)

### Setup

```bash
pnpm install
cp .env.example .env
```

Suba o PostgreSQL via Docker Compose (ou use seu servidor PostgreSQL local):

```bash
docker compose up -d
```

Configure `DATABASE_URL` no `.env`:

```env
# Com docker-compose.yml:
DATABASE_URL="postgresql://fachwortschatz:fachwortschatz_dev@localhost:5432/fachwortschatz"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Aplique o schema, popule o banco e inicie a aplicação:

```bash
pnpm db:push
pnpm db:seed
pnpm dev
```

### Validação antes de abrir um PR

Sempre execute os checks abaixo antes de enviar alterações:

```bash
pnpm typecheck
pnpm lint
pnpm build
```

---

## 2. Padrões de Código e Arquitetura

Antes de modificar a aplicação, consulte:
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — separação em camadas (`app`, `domain`, `db`, `services`, `store`, `components`).
- [`docs/STYLEGUIDE.md`](docs/STYLEGUIDE.md) — sistema de tokens, tipografia, acessibilidade e regras anti-AI-slop.

Diretrizes principais:

- **TypeScript estrito:** evite `any`, cast inseguro ou supressões sem justificativa técnica.
- **Fronteiras de camada:** acesso a banco permanece em `src/db/repositories/`, regras de domínio e schemas Zod em `src/domain/`, casos de uso em `src/services/` e validação obrigatória em todos os Route Handlers (`src/app/api/`).
- **UI consistente com o Styleguide:**
  - Não utilize gradientes decorativos roxo/ciano/indigo, glow orbs ou glassmorphism decorativo.
  - Não adicione emojis na interface — use ícones vetoriais de `lucide-react`.
  - Mantenha contraste WCAG 2.1 AA, navegação completa por teclado, foco visível (`:focus-visible`) e suporte a `prefers-reduced-motion`.
- **Commits claros:** prefira mensagens curtas e descritivas no imperativo (ex.: `feat(content): add BVH spatial acceleration concept`, `fix(graph): prevent label overlap on high DPI`).

---

## 3. Diretrizes Editoriais para Novos Conceitos

A credibilidade do Fachwortschatz depende de rigor técnico. Qualquer novo conceito — seja via PR no seed (`src/db/seed-data/`), importação JSON/CSV ou Issue — deve obedecer às regras abaixo.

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

## 4. Formato JSON e CSV para Contribuições em Lote

A aplicação suporta importação e exportação em `/gerenciar` (e via `POST /api/io/import`), validada pelo schema `importPayloadSchema` em `src/domain/schemas.ts`.

### Formato JSON

```json
{
  "mode": "upsert",
  "categories": [],
  "concepts": [
    {
      "slug": "bounding-volume-hierarchy",
      "name": "Bounding Volume Hierarchy",
      "ptName": "Hierarquia de Volumes Envolventes",
      "acronym": "BVH",
      "categorySlug": "geometria-matematica-3d",
      "conceptType": "estrutura_dados",
      "complexity": "intermediario",
      "editorialStatus": "em_validacao",
      "summary": "Árvore hierárquica de volumes delimitadores usada para acelerar consultas espaciais como raycasting e detecção de colisão.",
      "technicalExplanation": "Organiza primitivas geométricas em nós pai-filho cujos volumes (tipicamente AABBs) envolvem todos os descendentes, permitindo descartar subárvores inteiras durante a travessia.",
      "howItWorks": "Na construção, primitivas são particionadas recursivamente (ex.: via Surface Area Heuristic). Na consulta, testa-se interseção contra o volume raiz e desce-se apenas nos ramos interceptados.",
      "problemsSolved": [
        "Reduzir testes de ray-triangle de O(N) para O(log N) em cenas complexas",
        "Acelerar broad-phase de detecção de colisão em malhas estáticas"
      ],
      "whenToUse": [
        "Malhas com milhares de triângulos submetidas a raycasting frequente",
        "Ray tracing e path tracing em tempo real ou offline"
      ],
      "whenNotToUse": [
        "Cenas com poucas dezenas de primitivas onde o custo de travessia supera força bruta",
        "Geometrias que deformam completamente a cada quadro sem suporte a refit"
      ],
      "advantages": [
        "Excelente adaptação a distribuições espaciais não uniformes",
        "Menor consumo de memória em comparação a grades uniformes densas"
      ],
      "limitations": [
        "Custo de construção inicial (especialmente com SAH completo)",
        "Degradação da qualidade da árvore após muitos refits em malhas deformáveis"
      ],
      "applications": [
        "Raycasting interativo em Three.js com three-mesh-bvh",
        "Motores de path tracing e física"
      ],
      "technologies": ["WebGL2", "WebGPU", "Three.js"],
      "libraries": [
        {
          "name": "three-mesh-bvh",
          "ecosystem": "JavaScript / Three.js",
          "url": "https://github.com/gkjohnson/three-mesh-bvh"
        }
      ],
      "languages": ["TypeScript", "C++", "GLSL", "WGSL"],
      "codeExample": "mesh.geometry.computeBoundsTree();\nconst hits = raycaster.intersectObject(mesh, false);",
      "codeLanguage": "typescript",
      "visualDemoKey": null,
      "aiBasicPrompt": "Implemente aceleração espacial usando Bounding Volume Hierarchy (BVH) para raycasting em malhas triangulares.",
      "aiAdvancedPrompt": "Implemente uma BVH com AABBs e particionamento SAH para consultas ray-triangle. Separe a fase de build da travessia iterativa com pilha fixa para evitar recursão excessiva e inclua medição de nós visitados.",
      "aiKeywords": ["BVH", "AABB", "SAH", "ray-box intersection", "slab method"],
      "aiCaveats": [
        "Evite recursão profunda em shaders ou loops críticos; prefira travessia iterativa com pilha explícita",
        "Trate componentes de direção iguais a zero ao calcular o inverso do raio no slab method"
      ],
      "tags": ["raycasting", "spatial-indexing", "geometry"],
      "references": [
        {
          "title": "Physically Based Rendering: From Theory to Implementation — Bounding Volume Hierarchies",
          "url": "https://pbr-book.org/4ed/Primitives_and_Intersection_Acceleration/Bounding_Volume_Hierarchies",
          "kind": "docs",
          "sourceName": "PBR Book (4th ed.)",
          "verified": true
        }
      ]
    }
  ],
  "relations": [
    {
      "sourceSlug": "bounding-volume-hierarchy",
      "targetSlug": "aabb",
      "relationType": "prerequisite",
      "description": "Nós internos da BVH normalmente usam AABBs para testes rápidos de interseção."
    }
  ],
  "recipes": []
}
```

> O campo `mode` aceita `"upsert"` (atualiza existentes pelo `slug`) ou `"skip_existing"` (preserva registros já presentes).

### Formato CSV

Para importação tabular de conceitos, utilize UTF-8 com vírgula como separador e listas delimitadas por `|` (pipe) dentro das células.

Colunas recomendadas:

```csv
slug,name,ptName,acronym,categorySlug,conceptType,complexity,editorialStatus,summary,technicalExplanation,howItWorks,problemsSolved,whenToUse,whenNotToUse,advantages,limitations,applications,technologies,languages,aiBasicPrompt,aiAdvancedPrompt,aiKeywords,aiCaveats,tags
```

- Campos de texto com vírgulas ou quebras de linha devem estar entre aspas duplas (`"..."`).
- Para estruturas aninhadas (`libraries`, `references`, `relations`), prefira o formato **JSON**, pois preserva metadados tipados (`ecosystem`, `url`, `kind`, `verified`, `relationType`).

---

## 5. Checklist de Pull Request

Antes de abrir seu PR, verifique:

- [ ] `pnpm typecheck`, `pnpm lint` e `pnpm build` passam sem erros.
- [ ] Alterações de UI respeitam `docs/STYLEGUIDE.md` (sem emojis, sem gradientes genéricos, contraste adequado e navegação por teclado).
- [ ] Novos conceitos possuem `slug` único, categoria válida e ao menos uma referência real verificada.
- [ ] Exemplos de código foram revisados quanto à sintaxe e coerência técnica.
- [ ] A descrição do PR explica o **porquê** da mudança, como testar e referencia issues relacionadas (quando existirem).
