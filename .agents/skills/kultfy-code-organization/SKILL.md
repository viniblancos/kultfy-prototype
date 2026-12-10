---
name: kultfy-code-organization
description: >-
  Use this skill when organizing files, structuring directories, defining
  module boundaries between HTML, CSS, and Vanilla JS, configuring offline
  script loading, or managing local assets in the Kultfy MVP prototype.
---

# Organização de Código — Kultfy MVP

Guia para manter a arquitetura modular, sem *build step*, compatível com abertura direta via `file://` e fiel à especificação do protótipo Kultfy.

## 1. Mapa de Responsabilidade Única

Cada arquivo tem escopo estrito; nunca misture lógica de negócio no HTML ou estilos inline no JS (exceto `coverGradient` vindo dos dados):

| Arquivo | Responsabilidade exclusiva | Não deve conter |
| :--- | :--- | :--- |
| `index.html` | Casca semântica do App Shell, pontos de montagem das telas, barra superior/inferior, modais e contêiner de toasts. | Regras de negócio, dados mockados ou CSS extenso inline. |
| `css/tokens.css` | Design tokens (`:root`): paleta da marca, neutros, semânticas, tipografia, raios de borda e sombras. | Regras de layout, seletores de componentes ou classes utilitárias. |
| `css/styles.css` | Reset mínimo, App Shell responsivo, moldura desktop, componentes, estados visuais e transições leves. | Valores mágicos de cor/fonte que já existam em `tokens.css`. |
| `js/mockData.js` | Constantes imutáveis iniciais: `DEFAULT_USER`, `CATEGORIES`, `EXPERIENCES` (mínimo 6) e `INITIAL_TRANSACTIONS`. | Manipulação de DOM, leitura de `localStorage` ou event listeners. |
| `js/state.js` | Estado em memória, persistência (`kultfy_mvp_state_v1`), validações e mutadores de negócio (reservar, cancelar, concluir, avaliar, recarregar, resetar). | Strings HTML, `document.querySelector` ou renderização visual. |
| `js/ui.js` | Funções puras de template/renderização das telas 0–5, modais, toasts, escape de HTML e gerador de QR Code SVG. | Escrita direta no `localStorage` ou cálculo financeiro/regra de negócio. |
| `js/app.js` | Inicialização (`DOMContentLoaded`), roteamento de abas, delegação de eventos e orquestração entre `state.js` e `ui.js`. | Templates HTML gigantes espalhados ou duplicação de validações do `state.js`. |

## 2. Carregamento de Scripts Compatível com `file://`

Como o protótipo é demonstrado em bancas e pode ser aberto diretamente no navegador via `file://` (onde `<script type="module">` sofre bloqueio de CORS em muitos navegadores):

1. Carregue os scripts no `<head>` ou final do `<body>` com `defer` na ordem exata de dependência:
   ```html
   <script src="js/mockData.js" defer></script>
   <script src="js/state.js" defer></script>
   <script src="js/ui.js" defer></script>
   <script src="js/app.js" defer></script>
   ```
2. Exponha um único namespace global organizado (`window.Kultfy = window.Kultfy || {}`) anexando `Kultfy.data`, `Kultfy.state`, `Kultfy.ui` e `Kultfy.app`, evitando poluição do escopo global com dezenas de variáveis soltas.

## 3. Convenções de Nomenclatura

* **CSS:** Use prefixos claros por bloco/componente (ex: `.app-shell`, `.topbar`, `.bottom-nav`, `.exp-card`, `.sheet-backdrop`, `.toast`) e modificadores semânticos (`.is-active`, `.is-hidden`, `.badge--success`, `.badge--warning`).
* **Atributos de ação no DOM:** Prefira `data-action="..."` e `data-id="..."` / `data-tab="..."` para delegação de eventos em `app.js`, mantendo o HTML livre de `onclick="..."` inline.
* **JavaScript:** Funções em `camelCase`, constantes iniciais em `UPPER_SNAKE_CASE`, IDs de dados no padrão da spec (`usr_lucas`, `exp_01`–`exp_06`, `CONFIRMADO`, `CONCLUIDO`, `CANCELADO`).

## 4. Gestão de Assets e Funcionamento Offline

* **Logotipo oficial:** O repositório possui `img/kultfy-logo.png` (enquanto a spec cita `assets/logo-kultfy.jpg`). Use `img/kultfy-logo.png` como fonte única ou copie para `assets/logo-kultfy.jpg` caso adote a árvore literal da spec — nunca deixe uma referência `<img>` apontando para caminho inexistente.
* **Imagens das experiências:** Utilize `coverGradient` (gradientes CSS ricos definidos em `mockData.js`) combinados com ícones SVG inline da categoria. Isso garante carregamento instantâneo, visual consistente e zero dependência de URLs externas.
* **Ícones:** Todos os ícones de interface (abas, relógio, estrela, check, carteira, QR) devem ser SVG inline leves com `aria-hidden="true"`, sem fontes de ícones externas.

## 5. Validação Estrutural

1. Confirmar que não há imports externos, frameworks ou `type="module"` quebrando abertura via `file://`.
2. Verificar que cada arquivo JS/CSS respeita a tabela de responsabilidades da Seção 1.
3. Abrir `index.html` e confirmar no Network/Console que todos os arquivos CSS, JS e o logotipo carregam com status válido e sem erros.
