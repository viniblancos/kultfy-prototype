(() => {
  'use strict';

  window.Kultfy = window.Kultfy || {};

  const uiState = {
    activeTab: 'explorar',
    agendaSubTab: 'proximas',
    filters: {
      searchQuery: '',
      selectedCategory: 'Todas',
      onlyOffPeak: false
    },
    sheet: {
      experienceId: null,
      selectedSlotId: null
    },
    modal: {
      type: null, // 'checkin' | 'review' | 'topup' | null
      bookingId: null,
      topUpAmount: 50,
      reviewDraft: {
        rating: 5,
        tags: ['Desconectei das telas']
      }
    }
  };

  function getRefs() {
    return {
      shell: document.getElementById('appShell'),
      onboarding: document.getElementById('viewOnboarding'),
      topbar: document.getElementById('appTopbar'),
      topbarCreditsValue: document.getElementById('topbarCreditsValue'),
      content: document.getElementById('appContent'),
      bottomNav: document.getElementById('bottomNav'),
      agendaBadge: document.getElementById('agendaNavBadge'),
      sheetRoot: document.getElementById('sheetRoot'),
      modalRoot: document.getElementById('modalRoot')
    };
  }

  function syncChrome() {
    const state = window.Kultfy.state.getState();
    const refs = getRefs();

    if (!state.isAuthenticated) {
      refs.onboarding.hidden = false;
      refs.topbar.hidden = true;
      refs.content.hidden = true;
      refs.bottomNav.hidden = true;
      refs.onboarding.innerHTML = window.Kultfy.ui.renderOnboarding(state.user);
      return;
    }

    refs.onboarding.hidden = true;
    refs.topbar.hidden = false;
    refs.content.hidden = false;
    refs.bottomNav.hidden = false;

    refs.topbarCreditsValue.textContent = `${state.user.creditsBalance} créditos`;

    const upcomingCount = state.bookings.filter((b) => b.status === 'CONFIRMADO').length;
    if (upcomingCount > 0) {
      refs.agendaBadge.hidden = false;
      refs.agendaBadge.textContent = String(upcomingCount);
    } else {
      refs.agendaBadge.hidden = true;
    }

    const navButtons = refs.bottomNav.querySelectorAll('[data-tab]');
    navButtons.forEach((btn) => {
      const isCurrent = btn.getAttribute('data-tab') === uiState.activeTab;
      btn.classList.toggle('is-active', isCurrent);
      if (isCurrent) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });
  }

  function renderActiveView() {
    const state = window.Kultfy.state.getState();
    if (!state.isAuthenticated) {
      syncChrome();
      return;
    }

    syncChrome();
    const refs = getRefs();

    switch (uiState.activeTab) {
      case 'agenda':
        refs.content.innerHTML = window.Kultfy.ui.renderAgenda(state, uiState.agendaSubTab);
        break;
      case 'carteira':
        refs.content.innerHTML = window.Kultfy.ui.renderWallet(state);
        break;
      case 'perfil':
        refs.content.innerHTML = window.Kultfy.ui.renderProfile(state);
        break;
      case 'explorar':
      default:
        refs.content.innerHTML = window.Kultfy.ui.renderExplore(state, uiState.filters);
        break;
    }
  }

  function updateExploreResultsInPlace() {
    const resultsEl = document.getElementById('exploreResultsRegion');
    if (!resultsEl) {
      renderActiveView();
      return;
    }
    resultsEl.innerHTML = window.Kultfy.ui.renderExploreCardsHtml(
      window.Kultfy.data.EXPERIENCES,
      uiState.filters
    );
  }

  function renderSheet() {
    const refs = getRefs();
    if (!uiState.sheet.experienceId) {
      refs.sheetRoot.hidden = true;
      refs.sheetRoot.innerHTML = '';
      return;
    }

    const exp = window.Kultfy.state.getExperienceById(uiState.sheet.experienceId);
    if (!exp) {
      uiState.sheet.experienceId = null;
      refs.sheetRoot.hidden = true;
      refs.sheetRoot.innerHTML = '';
      return;
    }

    const state = window.Kultfy.state.getState();
    refs.sheetRoot.hidden = false;
    refs.sheetRoot.innerHTML = window.Kultfy.ui.renderExperienceSheet(
      exp,
      state,
      uiState.sheet.selectedSlotId
    );
  }

  function renderModal() {
    const refs = getRefs();
    if (!uiState.modal.type) {
      refs.modalRoot.hidden = true;
      refs.modalRoot.innerHTML = '';
      return;
    }

    const state = window.Kultfy.state.getState();

    if (uiState.modal.type === 'checkin') {
      const booking = state.bookings.find((b) => b.id === uiState.modal.bookingId);
      if (!booking) {
        closeModal();
        return;
      }
      refs.modalRoot.hidden = false;
      refs.modalRoot.innerHTML = window.Kultfy.ui.renderCheckInModal(booking);
      return;
    }

    if (uiState.modal.type === 'review') {
      const booking = state.bookings.find((b) => b.id === uiState.modal.bookingId);
      if (!booking) {
        closeModal();
        return;
      }
      refs.modalRoot.hidden = false;
      refs.modalRoot.innerHTML = window.Kultfy.ui.renderReviewModal(
        booking,
        uiState.modal.reviewDraft
      );
      return;
    }

    if (uiState.modal.type === 'topup') {
      refs.modalRoot.hidden = false;
      refs.modalRoot.innerHTML = window.Kultfy.ui.renderTopUpModal(uiState.modal.topUpAmount);
    }
  }

  function closeSheet() {
    uiState.sheet.experienceId = null;
    uiState.sheet.selectedSlotId = null;
    renderSheet();
  }

  function closeModal() {
    uiState.modal.type = null;
    uiState.modal.bookingId = null;
    renderModal();
  }

  function navigateToTab(tabName) {
    uiState.activeTab = tabName;
    closeSheet();
    renderActiveView();
    const refs = getRefs();
    if (refs.content) {
      refs.content.scrollTop = 0;
    }
  }

  function handleActionClick(event) {
    const trigger = event.target.closest('[data-action]');
    if (!trigger) return;

    const action = trigger.getAttribute('data-action');

    switch (action) {
      case 'goto-tab': {
        const targetTab = trigger.getAttribute('data-tab') || 'explorar';
        navigateToTab(targetTab);
        break;
      }

      case 'select-category': {
        const cat = trigger.getAttribute('data-category') || 'Todas';
        uiState.filters.selectedCategory = cat;
        renderActiveView();
        break;
      }

      case 'toggle-offpeak': {
        uiState.filters.onlyOffPeak = !uiState.filters.onlyOffPeak;
        renderActiveView();
        break;
      }

      case 'clear-search': {
        uiState.filters.searchQuery = '';
        renderActiveView();
        const input = document.getElementById('exploreSearchInput');
        if (input) input.focus();
        break;
      }

      case 'clear-filters': {
        uiState.filters.searchQuery = '';
        uiState.filters.selectedCategory = 'Todas';
        uiState.filters.onlyOffPeak = false;
        renderActiveView();
        break;
      }

      case 'open-experience': {
        const expId = trigger.getAttribute('data-id');
        uiState.sheet.experienceId = expId;
        uiState.sheet.selectedSlotId = null;
        renderSheet();
        break;
      }

      case 'close-sheet': {
        closeSheet();
        break;
      }

      case 'select-slot': {
        const slotId = trigger.getAttribute('data-slot-id');
        uiState.sheet.selectedSlotId = slotId;
        renderSheet();
        break;
      }

      case 'confirm-booking': {
        const expId = trigger.getAttribute('data-exp-id');
        const slotId = uiState.sheet.selectedSlotId;
        const result = window.Kultfy.state.createBooking(expId, slotId);

        if (!result.ok) {
          if (result.reason === 'INSUFFICIENT_CREDITS') {
            window.Kultfy.ui.showToast(
              'Saldo insuficiente — adicione créditos avulsos (Pay-per-use) para concluir.',
              'warning'
            );
            uiState.modal.type = 'topup';
            uiState.modal.topUpAmount = result.deficit <= 30 ? 30 : result.deficit <= 50 ? 50 : 100;
            renderModal();
          } else {
            window.Kultfy.ui.showToast(result.message, 'warning');
          }
          return;
        }

        closeSheet();
        uiState.activeTab = 'agenda';
        uiState.agendaSubTab = 'proximas';
        renderActiveView();
        window.Kultfy.ui.showToast(
          `Reserva confirmada! Código ${result.booking.code} pronto para check-in.`,
          'success'
        );
        break;
      }

      case 'open-quick-topup':
      case 'open-topup-confirm': {
        const amt = Number(trigger.getAttribute('data-amount')) || 50;
        uiState.modal.type = 'topup';
        uiState.modal.topUpAmount = amt;
        renderModal();
        break;
      }

      case 'select-topup-modal': {
        const amt = Number(trigger.getAttribute('data-amount')) || 50;
        uiState.modal.topUpAmount = amt;
        renderModal();
        break;
      }

      case 'confirm-topup': {
        const amt = Number(trigger.getAttribute('data-amount')) || uiState.modal.topUpAmount || 50;
        const res = window.Kultfy.state.topUpCredits(amt);
        closeModal();
        syncChrome();
        if (uiState.sheet.experienceId) {
          renderSheet();
        } else {
          renderActiveView();
        }
        if (res.ok) {
          window.Kultfy.ui.showToast(
            `+${res.added} créditos adicionados! Novo saldo: ${res.newBalance} créditos.`,
            'success'
          );
        }
        break;
      }

      case 'agenda-subtab': {
        const sub = trigger.getAttribute('data-subtab') || 'proximas';
        uiState.agendaSubTab = sub;
        renderActiveView();
        break;
      }

      case 'cancel-booking': {
        const bookingId = trigger.getAttribute('data-booking-id');
        const res = window.Kultfy.state.cancelBooking(bookingId);
        if (res.ok) {
          renderActiveView();
          window.Kultfy.ui.showToast(
            `Reserva cancelada — +${res.booking.creditsCost} créditos estornados integralmente.`,
            'default'
          );
        } else {
          window.Kultfy.ui.showToast(res.message, 'danger');
        }
        break;
      }

      case 'open-checkin': {
        const bookingId = trigger.getAttribute('data-booking-id');
        uiState.modal.type = 'checkin';
        uiState.modal.bookingId = bookingId;
        renderModal();
        break;
      }

      case 'simulate-checkin': {
        const bookingId = trigger.getAttribute('data-booking-id');
        const res = window.Kultfy.state.completeCheckIn(bookingId);
        if (!res.ok) {
          window.Kultfy.ui.showToast(res.message, 'danger');
          return;
        }

        uiState.agendaSubTab = 'historico';
        renderActiveView();

        // Abre automaticamente o Modal de Avaliação Pós-Experiência
        uiState.modal.type = 'review';
        uiState.modal.bookingId = bookingId;
        uiState.modal.reviewDraft = {
          rating: 5,
          tags: ['Desconectei das telas']
        };
        renderModal();
        break;
      }

      case 'open-review': {
        const bookingId = trigger.getAttribute('data-booking-id');
        uiState.modal.type = 'review';
        uiState.modal.bookingId = bookingId;
        uiState.modal.reviewDraft = {
          rating: 5,
          tags: ['Desconectei das telas']
        };
        renderModal();
        break;
      }

      case 'pick-star': {
        const star = Number(trigger.getAttribute('data-star')) || 5;
        uiState.modal.reviewDraft.rating = star;
        renderModal();
        break;
      }

      case 'toggle-review-tag': {
        const tag = trigger.getAttribute('data-tag');
        if (!tag) return;
        const list = uiState.modal.reviewDraft.tags;
        const idx = list.indexOf(tag);
        if (idx >= 0) {
          list.splice(idx, 1);
        } else {
          list.push(tag);
        }
        renderModal();
        break;
      }

      case 'submit-review': {
        const bookingId = trigger.getAttribute('data-booking-id');
        const { rating, tags } = uiState.modal.reviewDraft;
        const res = window.Kultfy.state.submitReview(bookingId, rating, tags);
        closeModal();
        renderActiveView();
        if (res.ok) {
          window.Kultfy.ui.showToast(
            'Obrigado pela avaliação! Seu tempo longe das telas foi atualizado.',
            'success'
          );
        }
        break;
      }

      case 'close-modal': {
        closeModal();
        break;
      }

      case 'toggle-interest': {
        const interest = trigger.getAttribute('data-interest');
        window.Kultfy.state.toggleInterest(interest);
        renderActiveView();
        break;
      }

      case 'reset-demo': {
        window.Kultfy.state.resetDemoState();
        closeModal();
        closeSheet();
        uiState.activeTab = 'explorar';
        uiState.agendaSubTab = 'proximas';
        uiState.filters = {
          searchQuery: '',
          selectedCategory: 'Todas',
          onlyOffPeak: false
        };
        syncChrome();
        window.Kultfy.ui.showToast(
          'Dados da demonstração restaurados (150 créditos disponíveis).',
          'default'
        );
        break;
      }

      default:
        break;
    }
  }

  function handleInput(event) {
    const target = event.target;
    if (!target || target.getAttribute('data-role') !== 'explore-search') return;

    const previousHadText = Boolean(uiState.filters.searchQuery);
    uiState.filters.searchQuery = target.value;
    const nowHasText = Boolean(uiState.filters.searchQuery);

    // Atualiza resultados sem perder o foco do campo de busca
    updateExploreResultsInPlace();

    // Gerencia botão de limpar busca dinamicamente sem recriar o input
    const box = target.closest('.search-box');
    if (box && previousHadText !== nowHasText) {
      const existingClear = box.querySelector('.search-box__clear');
      if (nowHasText && !existingClear) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'search-box__clear';
        btn.setAttribute('data-action', 'clear-search');
        btn.setAttribute('aria-label', 'Limpar busca');
        btn.textContent = '✕';
        box.appendChild(btn);
      } else if (!nowHasText && existingClear) {
        existingClear.remove();
      }
    }
  }

  function handleSubmit(event) {
    const form = event.target.closest('[data-action="login-form"]');
    if (!form) return;
    event.preventDefault();

    const emailField = form.querySelector('input[name="email"]');
    const emailValue = emailField ? emailField.value : '';
    const res = window.Kultfy.state.loginCorporate(emailValue);

    if (res.ok) {
      uiState.activeTab = 'explorar';
      renderActiveView();
      window.Kultfy.ui.showToast(
        `Benefício ${res.user.company} ativo — ${res.user.creditsBalance} créditos disponíveis`,
        'success'
      );
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      if (uiState.modal.type) {
        closeModal();
      } else if (uiState.sheet.experienceId) {
        closeSheet();
      }
    }
  }

  function init() {
    window.Kultfy.state.loadState();
    const refs = getRefs();
    if (!refs.shell) return;

    refs.shell.addEventListener('click', handleActionClick);
    refs.shell.addEventListener('input', handleInput);
    refs.shell.addEventListener('submit', handleSubmit);
    document.addEventListener('keydown', handleKeyDown);

    renderActiveView();
  }

  document.addEventListener('DOMContentLoaded', init);

  window.Kultfy.app = {
    init,
    navigateToTab
  };
})();
