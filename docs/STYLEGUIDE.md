# Fachwortschatz — Design System & Styleguide

> **Direção Estética:** Instrumento Técnico Suíço / Editorial de Engenharia  
> **Referências:** Linear, Raycast, Vercel Geist, documentação técnica de precisão (Stripe Docs, Radix, MDN moderno).  
> **Idioma da Interface:** Português do Brasil (PT-BR), mantendo termos técnicos originais em inglês como títulos primários com equivalente/tradução em PT-BR como subtítulo.

---

## 1. Princípios Anti-"AI Slop" (Regras Inegociáveis)

1. **Zero gradientes genéricos roxo/ciano/indigo** em fundos, botões, heros ou texto (`bg-gradient-to-r from-purple-...` é proibido).
2. **Zero glassmorphism decorativo** (`backdrop-blur` pesado apenas em overlays reais como Command Palette e modais).
3. **Zero blobs luminosos, glow orbs ou padrões de fundo ruidosos** — profundidade nasce da escada de elevação de superfícies e bordas hairline de `1px`.
4. **Zero emojis na UI** — usar exclusivamente ícones vetoriais técnicos minimalistas (`lucide-react`, stroke `1.5`, tamanho `15px–16px`).
5. **Zero cards gigantes com padding inflado e sombras pesadas** — preferir linhas densas porém respiráveis, divisores hairline (`1px solid`), listas tabulares e grids precisos.
6. **Zero marketing fluff** — o Dashboard é uma bancada de engenharia e descoberta imediata, não uma landing page de SaaS.
   - **Exceção deliberada (2026-11-28):** a página inicial (`/`) troca a bancada densa por uma grade de cards quadrados com mini-cenas 3D, um por elemento. As regras 1–4 continuam valendo ali: card em superfície e borda hairline padrão, sem gradiente, glow ou blur; a cor vem só da cena dentro do cubo. O dashboard denso continua em `/painel`.
7. **Sem preto puro `#000000` nem branco puro `#FFFFFF` em superfícies padrão** — usar neutros grafite levemente frios (slate-tinted obsidian) e tinta off-white legível.

---

## 2. Sistema de Cores (Dark-First)

Todas as combinações de texto passam WCAG 2.1 AA (contraste mínimo `4.5:1` para corpo e `3:1` para títulos/componentes UI).

### Superfícies (Escada de Elevação)
| Token CSS | Valor | Uso |
|---|---|---|
| `--bg-canvas` | `#090A0D` | Fundo principal da aplicação |
| `--bg-surface-1` | `#0F1116` | Sidebar, painéis principais, cards base |
| `--bg-surface-2` | `#151820` | Hover de linhas/cards, inputs, poços de código |
| `--bg-surface-3` | `#1C202B` | Menus, popovers, badges elevadas, teclas `<kbd>` |
| `--bg-overlay` | `rgba(6, 7, 10, 0.78)` | Backdrop de Command Palette e modais |

### Bordas (1px Hairline)
| Token CSS | Valor | Uso |
|---|---|---|
| `--border-subtle` | `rgba(255, 255, 255, 0.065)` | Divisores internos, gridlines de tabela |
| `--border-default` | `rgba(255, 255, 255, 0.11)` | Contorno de cards, inputs, sidebar |
| `--border-strong` | `rgba(255, 255, 255, 0.20)` | Hover ativo, elementos selecionados |
| `--border-focus` | `#6BA4FF` | Anel de foco acessível (`focus-visible`) |

### Tipografia (Ink)
| Token CSS | Valor | Contraste em `#0F1116` | Uso |
|---|---|---|---|
| `--text-primary` | `#F1F3F7` | ~16.8:1 | Títulos, termos técnicos, valores principais |
| `--text-secondary` | `#9CA3B2` | ~7.3:1 | Descrições, corpo editorial, metadados legíveis |
| `--text-muted` | `#747C8C` | ~4.6:1 | Labels secundárias, timestamps, placeholders |
| `--text-inverse` | `#090A0D` | ~16.8:1 | Texto sobre botão primário claro |

### Acentos & Sinais Semânticos
- **Ação Primária (Vercel/Linear pattern):** Fundo `#F1F3F7`, texto `#090A0D`, hover `#DCE1EA`. Limpo, atemporal, zero ruído.
- **Acento Técnico (Links ativos, nós selecionados, foco):** `#6BA4FF` (Ice Cobalt) / fundo suave `rgba(107, 164, 255, 0.11)`.
- **Status Editorial:**
  - `rascunho`: `#7D8596` (Grafite)
  - `em_validacao`: `#E2A83B` (Âmbar Técnico)
  - `verificado`: `#6BA4FF` (Azul Técnico)
  - `publicado`: `#38B97E` (Esmeralda Contida)
- **Status de Domínio (Aprendizado):**
  - `nao_estudado`: `#636A78`
  - `quero_aprender`: `#6BA4FF`
  - `estudando`: `#E2A83B`
  - `conheco`: `#38B97E`
  - `implementei`: `#F1F3F7` (com indicador sólido de check)
- **Complexidade:**
  - `basico`: `#38B97E` (1 barra ativa)
  - `intermediario`: `#E2A83B` (2 barras ativas)
  - `avancado`: `#E06C75` (3 barras ativas)

### Paleta Harmonizada de Categorias (Apenas dots 6px, bordas sutis e nós do grafo)
Nunca pintar cards inteiros com essas cores — usar apenas como ponto identificador (`6px`) ou anel no Knowledge Graph:
1. Geometria & Matemática 3D: `#6BA4FF`
2. Geração Procedural: `#38B97E`
3. Shaders & Materiais: `#C084FC` (suave, só em dot/grafo)
4. Iluminação & Renderização: `#E2A83B`
5. Física & Simulações: `#F07178`
6. Partículas & Fluidos: `#38BDF8`
7. Animação & Comportamento: `#FB923C`
8. Performance & GPU: `#F472B6`
9. IA & Agentes: `#A3E635`
10. Materiais & Assets PBR: `#D4A373`
11. Áudio Espacial: `#2DD4BF`
12. Arquitetura de Software: `#94A3B8`
13. Three.js & Web 3D: `#818CF8`
14. Matemática Aplicada & Transversais: `#E5C07B`

---

## 3. Tipografia (Dupla Precisa)

Carregada exclusivamente via `next/font/google` (zero layout shift, `display: "swap"`):

- **Sans Principal (`--font-geist`):** `Geist` (pesos 400, 500, 600, 700)
  - Títulos de página: `24px–28px`, `font-semibold`, `tracking-[-0.025em]`, `leading-[1.2]`
  - Títulos de seção: `16px–18px`, `font-medium`, `tracking-[-0.015em]`, `leading-[1.35]`
  - Corpo técnico: `14px–15px`, `leading-[1.65]`, largura máxima de leitura `68ch`
  - UI compacta: `13px`, `leading-[1.45]`
- **Monospace Técnica (`--font-jetbrains-mono`):** `JetBrains Mono` (pesos 400, 500, 600)
  - Micro-labels de seção: `11px`, `uppercase`, `tracking-[0.08em]`, `font-medium`, `--text-muted`
  - Contadores, KPIs, índices, siglas, atalhos `<kbd>`, slugs, blocos de código e preview de prompt: sempre com `tabular-nums`.

---

## 4. Geometria, Espaçamento & Layout

- **Border Radius contido:**
  - `4px` (`rounded`) para tags, kbd, inputs compactos, badges
  - `6px` (`rounded-md`) para botões, itens de sidebar, cards compactos
  - `8px` (`rounded-lg`) para painéis principais, blocos de código, modais
- **Grid de Espaçamento:** múltiplos de `4px` (`4, 8, 12, 16, 20, 24, 32, 48`).
- **Shell da Aplicação:**
  - Sidebar esquerda fixa em desktop: `240px` (`bg-[var(--bg-surface-1)]`, borda direita `1px solid var(--border-subtle)`).
  - Topbar discreta (`52px`) com breadcrumbs contextuais, gatilho rápido `⌘K` (Command Palette), e contador do Prompt Builder quando há conceitos selecionados na bandeja.
  - Área de conteúdo principal: `max-w-[1280px]`, padding horizontal `24px` (mobile) / `32px` (desktop). Exceção: `/grafo` usa viewport completo (`calc(100vh - 52px)`) sem desperdício de margem.
  - Em mobile (`< 1024px`): drawer deslizante acessível com botão de menu, foco preso quando aberto e fechamento com `Escape`.

---

## 5. Microinterações & Acessibilidade

- **Transições rápidas e secas:** `150ms cubic-bezier(0.2, 0, 0, 1)` para cores, bordas e hover. Sem bounce infantil.
- **`prefers-reduced-motion`:** desativa animações de transição e movimentação automática de simulação quando ativado.
- **Atalhos de teclado:**
  - `⌘K` / `Ctrl+K`: abre Command Palette global (busca instantânea de conceitos, problemas e navegação).
  - `Escape`: fecha modais, drawers e limpa seleção no grafo.
  - Foco sempre visível via `:focus-visible` (`outline: 2px solid var(--border-focus); outline-offset: 2px`).
- **Link "Pular para o conteúdo"** no topo da árvore DOM para leitores de tela e navegação por teclado.
- **Landmarks semânticos:** `<aside aria-label="Navegação principal">`, `<header>`, `<main id="main-content">`, `<article>`, `aria-current="page"`.
