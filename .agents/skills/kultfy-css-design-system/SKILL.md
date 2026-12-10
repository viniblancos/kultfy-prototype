---
name: kultfy-css-design-system
description: >-
  Use this skill when creating or editing CSS design tokens, mobile App Shell
  layout, desktop smartphone frame, cards, badges, bottom sheets, modals,
  toasts, responsiveness, or animations in the Kultfy MVP prototype.
---

# Design System e CSS — Kultfy MVP

Guia de estilização para manter fidelidade total à identidade visual da **Kultfy** e ao padrão de layout mobile App Shell definido na especificação.

## 1. Tokens Obrigatórios (`css/tokens.css`)

Defina todos os tokens no seletor `:root` e nunca espalhe valores hexadecimais duplicados em `styles.css`:

```css
:root {
  /* Marca */
  --color-primary: #8E00C8;
  --color-primary-dark: #6D009B;
  --color-primary-soft: #F5E6FA;

  /* Neutros */
  --color-bg: #F8F7FA;
  --color-surface: #FFFFFF;
  --color-border: #E8E4EE;
  --color-text-primary: #1B1523;
  --color-text-secondary: #625B6B;

  /* Semânticas */
  --color-success: #16A34A;
  --color-success-soft: #DCFCE7;
  --color-warning: #D97706;
  --color-warning-soft: #FEF3C7;
  --color-danger: #DC2626;
  --color-danger-soft: #FEE2E2;

  /* Tipografia */
  --font-display: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  --font-body: 'Inter', system-ui, -apple-system, sans-serif;

  /* Raios, Layout e Sombras */
  --radius-card: 16px;
  --radius-button: 12px;
  --radius-pill: 999px;
  --radius-device: 28px;

  --app-max-width: 430px;
  --topbar-height: 56px;
  --bottomnav-height: 68px;

  --shadow-sm: 0 2px 8px rgba(27, 21, 35, 0.06);
  --shadow-md: 0 8px 24px rgba(27, 21, 35, 0.10);
  --shadow-device: 0 24px 60px rgba(17, 12, 24, 0.35);
}
```

## 2. Padrão Mobile App Shell (`css/styles.css`)

* **Reset mínimo:** `*, *::before, *::after { box-sizing: border-box; }` e `body { margin: 0; font-family: var(--font-body); background: var(--color-bg); color: var(--color-text-primary); }`.
* **Container principal (`.app-shell`):**
  * Largura `100%`, `max-width: var(--app-max-width)`, `height: 100dvh`, `margin: 0 auto`, `position: relative`, `display: flex`, `flex-direction: column`, `overflow: hidden`, `background: var(--color-bg)`.
* **Moldura Desktop (`@media (min-width: 481px)`):**
  * `body` centraliza `.app-shell` com `display: flex; align-items: center; justify-content: center; min-height: 100dvh; padding: 16px; background: #1B1523;` (fundo neutro escuro/suave).
  * `.app-shell` recebe `height: min(880px, calc(100dvh - 32px)); border-radius: var(--radius-device); box-shadow: var(--shadow-device); border: 1px solid rgba(255, 255, 255, 0.08);`.
* **Regiões fixas dentro do shell:**
  * **Top Bar:** `height: var(--topbar-height)` (`56px`), `flex-shrink: 0`, fundo `--color-surface`, borda inferior `1px solid var(--color-border)`.
  * **Área de Conteúdo (`.app-content`):** `flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 16px 16px 84px;` (`padding-bottom: 84px` evita sobreposição pela Bottom Nav).
  * **Bottom Navigation Bar:** Fixa/ancorada na base do shell (`height: var(--bottomnav-height)` = `68px`), 4 colunas iguais (`grid-template-columns: repeat(4, 1fr)`), fundo `--color-surface`, borda superior `1px solid var(--color-border)`.

## 3. Ergonomia e Prevenção de Overflow (`360px`–`430px`)

* **Alvos de toque:** Botões primários, itens da bottom nav, chips de horário e itens de menu devem ter `min-height: 48px` (ou área clicável equivalente).
* **Zero overflow horizontal:**
  * Todo filho direto de Flex/Grid que contenha texto longo deve ter `min-width: 0`.
  * Carrosséis horizontais (ex: categorias) devem usar `display: flex; gap: 8px; overflow-x: auto; max-width: 100%; scrollbar-width: none;` para rolar internamente sem estourar a largura da viewport.
  * Imagens devem usar `max-width: 100%; display: block;`.

## 4. Padrões de Componentes Visuais

* **Títulos e números de créditos:** Aplicar `font-family: var(--font-display)` e `font-variant-numeric: tabular-nums` em saldos e contadores.
* **Badges e Pílulas:** `border-radius: var(--radius-pill)`:
  * `Material Incluso`: fundo `--color-success-soft`, texto `--color-success`.
  * `Horário Ocioso`: fundo `--color-warning-soft`, texto `--color-warning`.
  * Pílula de créditos e categoria ativa: `--color-primary-soft` com texto `--color-primary`, ou fundo sólido `--color-primary` com texto branco quando selecionada.
* **Bloco Aliviador de Dor (Detalhes):** Caixa com `background: var(--color-success-soft)`, borda sutil verde e `border-radius: var(--radius-card)`.
* **Cartão da Carteira:** Gradiente baseado em `--color-primary` (`#8E00C8` → `#6D009B`), texto branco e barra de progresso contrastante.
* **Modais e Bottom Sheets:** Posicionados com `position: absolute; inset: 0;` dentro de `.app-shell` (nunca `position: fixed` cobrindo a tela desktop inteira fora da moldura do celular).
* **Animações:** Usar apenas propriedades compositor-friendly (`transform`, `opacity`) e respeitar `@media (prefers-reduced-motion: reduce)`.

## 5. Checklist de Validação Visual

1. Testar no DevTools em `360x740`, `390x844` e desktop `1280x800`: verificar `document.documentElement.scrollWidth <= document.documentElement.clientWidth` e ausência de scroll horizontal dentro de `.app-content`.
2. Confirmar que modais, bottom sheets e toasts ficam contidos dentro da moldura do smartphone no desktop.
3. Conferir contraste de texto sobre `--color-primary`, `--color-success-soft` e `--color-warning-soft`.
