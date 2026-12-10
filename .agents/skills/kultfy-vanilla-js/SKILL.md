---
name: kultfy-vanilla-js
description: >-
  Use this skill when implementing or maintaining mockData.js, state.js, ui.js,
  or app.js in the Kultfy MVP: state transitions, localStorage persistence,
  credit/booking business rules, deterministic SVG QR Code generation, event
  delegation, or demo reset logic.
---

# JavaScript Vanilla (ES6+) — Kultfy MVP

Guia técnico para os quatro módulos em `js/` sem frameworks, sem *build step* e com execução limpa via `file://` ou servidor local.

## 1. Contrato de Módulos (`window.Kultfy`)

Cada arquivo registra seu submódulo em `window.Kultfy = window.Kultfy || {}` usando IIFE (`(() => { 'use strict'; ... })()`), evitando vazamento de variáveis globais.

### 1.1 `js/mockData.js` (`Kultfy.data`)
* `STORAGE_KEY = 'kultfy_mvp_state_v1'`
* `DEFAULT_USER`: objeto completo do Lucas Mendes (`id: 'usr_lucas'`, `name: 'Lucas Mendes'`, `email: 'lucas.mendes@techcorp.com.br'`, `role: 'Analista de Sistemas'`, `company: 'TechCorp Brasil'`, `benefitPlan: 'Benefício Cultural Corporativo'`, `monthlyAllowance: 150`, `creditsBalance: 150`, `screenFreeMinutes: 120`, `hobbiesTested: ['Música', 'Cerâmica']`, `interests: ['Música', 'Cerâmica', 'Culinária', 'Board Games']`).
* `CATEGORIES`: `['Todas', 'Música', 'Artesanato & Cerâmica', 'Culinária', 'Jogos & RPG']`.
* `EXPERIENCES`: mínimo 6 experiências (`exp_01` a `exp_06`) com todos os campos obrigatórios da spec (`equipmentIncluded: true`, `includedItems`, `level`, `rating`, `reviewsCount`, `coverGradient`, `slots` com `isOffPeak`).
* `INITIAL_TRANSACTIONS`: crédito inicial `+150` do subsídio corporativo `TechCorp Brasil`.
* `FEEDBACK_TAGS`: `['Desconectei das telas', 'Professor acolhedor', 'Ótima estrutura', 'Quero repetir']`.

### 1.2 `js/state.js` (`Kultfy.state`)
Responsável único por ler/gravar `localStorage` e aplicar regras de negócio:

* **Persistência segura (`loadState` / `saveState`):**
  * Envolver `localStorage.getItem` e `localStorage.setItem` em `try/catch` (fallback em memória caso haja JSON inválido ou restrição de storage).
  * Sempre gravar imediatamente após qualquer mutação sob a chave `kultfy_mvp_state_v1`.
  * Clonar objetos iniciais (`structuredClone` ou cópia profunda JSON) ao inicializar ou resetar para nunca mutar `Kultfy.data`.
* **Regras obrigatórias nos mutadores:**
  * `loginCorporate(email)`: valida/atualiza estado autenticado e mantém os 150 créditos iniciais (ou saldo persistido).
  * `createBooking(experienceId, slotId)`:
    1. Localiza experiência e slot.
    2. Impede reserva duplicada se já existir reserva com status `'CONFIRMADO'` para o mesmo `experienceId` + `slotId`.
    3. Verifica `creditsBalance >= experience.creditsCost`; se insuficiente, retorna `{ ok: false, reason: 'INSUFFICIENT_CREDITS' }`.
    4. Debita `creditsCost`, cria reserva com código único (ex: `KTF-8492`) e status `'CONFIRMADO'`, adiciona lançamento negativo no extrato (`transactions`) e salva.
  * `cancelBooking(bookingId)`:
    1. Só cancela se status for `'CONFIRMADO'`.
    2. Altera status para `'CANCELADO'`, estorna 100% de `creditsCost` em `creditsBalance`, adiciona lançamento positivo de estorno no extrato e salva.
  * `completeCheckIn(bookingId)`:
    1. Altera status para `'CONCLUIDO'`.
    2. Soma `durationMinutes` em `user.screenFreeMinutes`.
    3. Adiciona a categoria da experiência em `user.hobbiesTested` (sem duplicar) se ainda não estiver presente.
    4. Salva e retorna a reserva concluída para disparar o modal de avaliação.
  * `submitReview(bookingId, rating, tags)`: grava `{ rating, tags, createdAt }` na reserva concluída e salva.
  * `topUpCredits(amount)`: soma `amount` (`30`, `50` ou `100`) em `creditsBalance`, registra no extrato e salva.
  * `toggleInterest(interest)`: adiciona/remove interesse no array `user.interests` e salva.
  * `resetDemoState()`: remove `kultfy_mvp_state_v1` do `localStorage`, restaura o estado inicial limpo e salva/retorna o estado novo.

### 1.3 `js/ui.js` (`Kultfy.ui`)
* **Renderização pura:** Funções `renderOnboarding`, `renderExplore`, `renderExperienceSheet`, `renderAgenda`, `renderCheckinModal`, `renderReviewModal`, `renderWallet`, `renderProfile` e `showToast(message, variant)`.
* **Escapamento obrigatório:** Helper `escapeHtml(str)` aplicado a todos os textos interpolados.
* **QR Code SVG em JS puro (`generateQrSvg(code)`):**
  * Gerar uma matriz determinística (ex: `21x21`) a partir do hash simples da string `code` (ex: `KTF-8492`), desenhando os 3 quadrados localizadores (finder patterns) nos cantos e os módulos internos em `<svg viewBox="0 0 21 21">` com `<rect>` pretos sobre fundo branco. Sem Canvas externo ou bibliotecas de terceiros.

### 1.4 `js/app.js` (`Kultfy.app`)
* Inicializa no evento `DOMContentLoaded`.
* Mantém estado efêmero de UI (aba atual `'explorar' | 'agenda' | 'carteira' | 'perfil'`, sub-aba da agenda `'proximas' | 'historico'`, busca, categoria ativa, filtro `onlyOffPeak`, experiência/slot selecionado no sheet).
* Usa delegação de eventos no `#appShell` (`click`, `input`, `submit`) baseada em `data-action`.
* Atualiza apenas o necessário (ex: preserva foco no `<input type="search">` ao digitar na aba Explorar, re-renderizando só a lista de cards filtrada em vez de destruir o campo de busca).

## 2. Verificação Técnica JS

1. Abrir DevTools Console e executar toda a jornada (login → filtro → reserva → tentativa de reserva duplicada → check-in → avaliação → recarga → cancelamento → reset) verificando **zero erros ou exceções**.
2. Inspecionar `localStorage.getItem('kultfy_mvp_state_v1')` antes e depois de recarregar (`F5`) para confirmar sincronização.
3. Confirmar que **Resetar Dados da Demo** restaura `creditsBalance: 150` e limpa reservas/transações extras.
