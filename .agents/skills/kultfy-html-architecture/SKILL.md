---
name: kultfy-html-architecture
description: >-
  Use this skill when authoring or refactoring index.html, structuring semantic
  HTML5 landmarks for the App Shell, adding modal/bottom-sheet containers,
  configuring Google Fonts, or ensuring accessibility in the Kultfy MVP.
---

# Arquitetura HTML5 e Acessibilidade — Kultfy MVP

Guia para estruturar `index.html` com semântica limpa, carregamento offline resiliente e acessibilidade adequada a um aplicativo mobile interativo.

## 1. Estrutura do Documento (`index.html`)

* Declarar `<html lang="pt-BR">` e `<meta charset="UTF-8">`.
* Viewport mobile correta:
  ```html
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  ```
* Carregar Google Fonts (`Plus Jakarta Sans` pesos 600/700 e `Inter` pesos 400/500/600) com `display=swap`; o CSS já garante fallback `system-ui, sans-serif` caso esteja offline.
* Ordem obrigatória de folhas de estilo e scripts:
  1. `css/tokens.css`
  2. `css/styles.css`
  3. `js/mockData.js`, `js/state.js`, `js/ui.js`, `js/app.js` com `defer`.

## 2. Landmarks do App Shell

Organizar toda a aplicação dentro de um único container `.app-shell` para suportar tanto telas pequenas quanto a moldura mobile no desktop:

```html
<div class="app-shell" id="appShell">
  <!-- Tela 0: Onboarding / Login Corporativo (sobrepõe ou alterna com o shell logado) -->
  <section id="viewOnboarding" class="onboarding-screen" aria-label="Acesso Corporativo"></section>

  <!-- Shell Autenticado -->
  <header class="topbar" id="appTopbar">
    <!-- Logo reduzido à esquerda + botão pílula de créditos à direita -->
  </header>

  <main class="app-content" id="appContent" tabindex="-1">
    <!-- Renderização da aba ativa: Explorar, Agenda, Carteira ou Perfil -->
  </main>

  <nav class="bottom-nav" id="bottomNav" aria-label="Navegação principal">
    <!-- 4 botões: Explorar, Agenda, Carteira, Perfil -->
  </nav>

  <!-- Camadas de overlay contidas dentro do shell -->
  <div id="sheetRoot" class="overlay-root" hidden></div>
  <div id="modalRoot" class="overlay-root" hidden></div>
  <div id="toastRegion" class="toast-region" aria-live="polite" aria-atomic="true"></div>
</div>
```

## 3. Regras de Semântica e Acessibilidade

1. **Elementos interativos reais:**
   * Use `<button type="button">` para cards clicáveis (ou botão explícito cobrindo a ação), abas da Bottom Nav, chips de filtro, slots de horário, estrelas de avaliação e ações de modal. Nunca use `<div>` ou `<span>` clicável sem papel semântico e suporte a teclado.
   * No formulário de Onboarding (`Tela 0`), use `<form>` com `<label>` associado ao input de e-mail (`lucas.mendes@techcorp.com.br`) e `<button type="submit">`.
2. **Estados ARIA dinâmicos:**
   * Na aba ativa da `<nav class="bottom-nav">`, definir `aria-current="page"`.
   * Em chips de filtro/categoria e estrelas selecionáveis, usar `aria-pressed="true|false"` (ou `role="radiogroup"` / `aria-checked` quando aplicável).
   * Em modais e bottom sheets (Detalhes, Check-in QR Code, Avaliação, Recarga), usar `role="dialog"`, `aria-modal="true"` e `aria-labelledby` apontando para o título do modal.
   * No campo de busca em tempo real, usar `<label class="sr-only">` e `type="search"`.
3. **Imagens e ícones:**
   * O logotipo (`img/kultfy-logo.png`) deve ter `alt="Kultfy"`.
   * Ícones decorativos em SVG inline devem ter `aria-hidden="true"` e `focusable="false"`.
   * Botões apenas com ícone (como voltar ou fechar modal) devem ter `aria-label` descritivo (ex: `aria-label="Voltar para Explorar"`).

## 4. Prevenção de XSS em Templates HTML

Como as views são renderizadas via template strings em `js/ui.js`, qualquer dado textual vindo de arrays/estado deve ser sanitizado via helper `escapeHtml()` antes da interpolação, mantendo o HTML estrutural previsível e seguro.

## 5. Validação HTML

1. Conferir que `index.html` possui apenas um `<main>`, `<header>` e `<nav>` principal visíveis no estado autenticado.
2. Testar navegação por `Tab` / `Enter` no Onboarding, abas da Bottom Nav, seleção de horários e modais.
3. Confirmar que não há referências quebradas de `<img src>`, `<link href>` ou `<script src>`.
