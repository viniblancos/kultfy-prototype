(() => {
  'use strict';

  window.Kultfy = window.Kultfy || {};

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function formatNowLabel() {
    try {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      return `Hoje · ${hh}:${mm}`;
    } catch (_) {
      return 'Hoje';
    }
  }

  function buildInitialState() {
    const { DEFAULT_USER, INITIAL_TRANSACTIONS } = window.Kultfy.data;
    return {
      version: 1,
      isAuthenticated: false,
      user: deepClone(DEFAULT_USER),
      bookings: [],
      transactions: deepClone(INITIAL_TRANSACTIONS)
    };
  }

  let currentState = null;

  function saveState() {
    if (!currentState) return;
    try {
      localStorage.setItem(window.Kultfy.data.STORAGE_KEY, JSON.stringify(currentState));
    } catch (_) {
      // Fallback silencioso caso o storage esteja bloqueado no ambiente
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(window.Kultfy.data.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.user && Array.isArray(parsed.bookings) && Array.isArray(parsed.transactions)) {
          currentState = parsed;
          return currentState;
        }
      }
    } catch (_) {
      // Se corrompido ou indisponível, recria estado inicial limpo
    }
    currentState = buildInitialState();
    saveState();
    return currentState;
  }

  function getState() {
    if (!currentState) {
      return loadState();
    }
    return currentState;
  }

  function getExperienceById(experienceId) {
    return window.Kultfy.data.EXPERIENCES.find((exp) => exp.id === experienceId) || null;
  }

  function hasActiveBooking(experienceId, slotId) {
    const state = getState();
    return state.bookings.some(
      (b) => b.experienceId === experienceId && b.slotId === slotId && b.status === 'CONFIRMADO'
    );
  }

  function generateCheckInCode(bookingsCount) {
    const seed = 8492 + bookingsCount * 137;
    const digits = String(seed % 9000 + 1000).slice(0, 4);
    return `KTF-${digits}`;
  }

  function loginCorporate(emailInput) {
    const state = getState();
    const cleaned = String(emailInput || '').trim();
    if (cleaned) {
      state.user.email = cleaned;
    }
    state.isAuthenticated = true;
    saveState();
    return { ok: true, user: state.user };
  }

  function createBooking(experienceId, slotId) {
    const state = getState();
    const exp = getExperienceById(experienceId);
    if (!exp) {
      return { ok: false, reason: 'NOT_FOUND', message: 'Experiência não encontrada.' };
    }

    const slot = exp.slots.find((s) => s.id === slotId);
    if (!slot) {
      return { ok: false, reason: 'INVALID_SLOT', message: 'Selecione um horário disponível.' };
    }

    // Regra 1: Impedir reserva duplicada ativa para mesmo experienceId + slot
    if (hasActiveBooking(experienceId, slotId)) {
      return {
        ok: false,
        reason: 'DUPLICATE_BOOKING',
        message: 'Você já possui uma reserva ativa para este horário.'
      };
    }

    // Regra 2: Verificar integridade de saldo
    if (state.user.creditsBalance < exp.creditsCost) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_CREDITS',
        deficit: exp.creditsCost - state.user.creditsBalance,
        message: 'Saldo insuficiente para esta experiência.'
      };
    }

    state.user.creditsBalance -= exp.creditsCost;

    const booking = {
      id: `bkg_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      code: generateCheckInCode(state.bookings.length),
      experienceId: exp.id,
      title: exp.title,
      partner: exp.partner,
      category: exp.category,
      neighborhood: exp.neighborhood,
      durationMinutes: exp.durationMinutes,
      creditsCost: exp.creditsCost,
      slotId: slot.id,
      slotLabel: slot.label,
      isOffPeak: Boolean(slot.isOffPeak),
      status: 'CONFIRMADO',
      createdAtLabel: formatNowLabel(),
      review: null
    };

    state.bookings.unshift(booking);

    state.transactions.unshift({
      id: `tx_${Date.now()}_debit`,
      type: 'BOOKING',
      title: `Reserva · ${exp.title}`,
      dateLabel: `${formatNowLabel()} · ${exp.partner}`,
      amount: -exp.creditsCost
    });

    saveState();
    return { ok: true, booking };
  }

  function cancelBooking(bookingId) {
    const state = getState();
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking || booking.status !== 'CONFIRMADO') {
      return { ok: false, message: 'Reserva não pode ser cancelada.' };
    }

    booking.status = 'CANCELADO';
    booking.cancelledAtLabel = formatNowLabel();

    // Estorno integral (100%)
    state.user.creditsBalance += booking.creditsCost;

    state.transactions.unshift({
      id: `tx_${Date.now()}_refund`,
      type: 'REFUND',
      title: `Estorno · ${booking.title}`,
      dateLabel: `${formatNowLabel()} · Cancelamento sem multa`,
      amount: booking.creditsCost
    });

    saveState();
    return { ok: true, booking };
  }

  function completeCheckIn(bookingId) {
    const state = getState();
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking || booking.status !== 'CONFIRMADO') {
      return { ok: false, message: 'Reserva inválida para check-in.' };
    }

    booking.status = 'CONCLUIDO';
    booking.completedAtLabel = formatNowLabel();

    // Incrementa tempo longe das telas
    state.user.screenFreeMinutes += Number(booking.durationMinutes || 0);

    // Atualiza hobbies experimentados (categorias distintas concluídas)
    const normalizedHobby =
      booking.category === 'Artesanato & Cerâmica' ? 'Artesanato & Cerâmica' : booking.category;

    if (!state.user.hobbiesTested.includes(normalizedHobby)) {
      state.user.hobbiesTested.push(normalizedHobby);
    }

    saveState();
    return { ok: true, booking };
  }

  function submitReview(bookingId, rating, tags) {
    const state = getState();
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking) {
      return { ok: false, message: 'Reserva não encontrada para avaliação.' };
    }

    const validRating = Math.min(5, Math.max(1, Number(rating) || 5));
    const cleanTags = Array.isArray(tags) ? tags.slice(0, 4) : [];

    booking.review = {
      rating: validRating,
      tags: cleanTags,
      submittedAtLabel: formatNowLabel()
    };

    saveState();
    return { ok: true, booking };
  }

  function topUpCredits(amount) {
    const state = getState();
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      return { ok: false, message: 'Valor de recarga inválido.' };
    }

    state.user.creditsBalance += numericAmount;

    state.transactions.unshift({
      id: `tx_${Date.now()}_topup`,
      type: 'TOPUP',
      title: `Recarga Avulsa (Pay-per-use)`,
      dateLabel: `${formatNowLabel()} · PIX / Cartão`,
      amount: numericAmount
    });

    saveState();
    return { ok: true, newBalance: state.user.creditsBalance, added: numericAmount };
  }

  function toggleInterest(interestName) {
    const state = getState();
    const target = String(interestName || '').trim();
    if (!target) return { ok: false };

    const idx = state.user.interests.indexOf(target);
    if (idx >= 0) {
      state.user.interests.splice(idx, 1);
    } else {
      state.user.interests.push(target);
    }

    saveState();
    return { ok: true, interests: state.user.interests };
  }

  function getAllowanceUsage() {
    const state = getState();
    const allowance = state.user.monthlyAllowance || 150;
    const activeOrCompletedSpend = state.bookings
      .filter((b) => b.status === 'CONFIRMADO' || b.status === 'CONCLUIDO')
      .reduce((acc, b) => acc + Number(b.creditsCost || 0), 0);

    const usedFromAllowance = Math.min(allowance, activeOrCompletedSpend);
    const percent = Math.min(100, Math.round((usedFromAllowance / allowance) * 100));

    return {
      allowance,
      used: usedFromAllowance,
      percent
    };
  }

  function resetDemoState() {
    try {
      localStorage.removeItem(window.Kultfy.data.STORAGE_KEY);
    } catch (_) {
      // Ignora erro de remoção se storage indisponível
    }
    currentState = buildInitialState();
    saveState();
    return currentState;
  }

  window.Kultfy.state = {
    loadState,
    getState,
    getExperienceById,
    hasActiveBooking,
    loginCorporate,
    createBooking,
    cancelBooking,
    completeCheckIn,
    submitReview,
    topUpCredits,
    toggleInterest,
    getAllowanceUsage,
    resetDemoState
  };
})();
