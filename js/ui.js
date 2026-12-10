(() => {
  'use strict';

  window.Kultfy = window.Kultfy || {};

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeText(value) {
    return String(value ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  function formatScreenFreeHours(minutes) {
    const total = Math.max(0, Number(minutes) || 0);
    const h = Math.floor(total / 60);
    const m = total % 60;
    if (h === 0) return `${m}min`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  }

  function getInitials(fullName) {
    const parts = String(fullName || 'LM')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length === 0) return 'LM';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getCategorySvg(iconKey) {
    switch (iconKey) {
      case 'music':
        return `<svg class="exp-card__art" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>`;
      case 'craft':
        return `<svg class="exp-card__art" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 2C8 6 6 9.5 6 13a6 6 0 0 0 12 0c0-3.5-2-7-6-11z"></path><path d="M8 19h8"></path></svg>`;
      case 'culinary':
        return `<svg class="exp-card__art" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"></path><line x1="6" y1="17" x2="18" y2="17"></line></svg>`;
      default:
        return `<svg class="exp-card__art" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"></rect><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"></circle><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor"></circle><circle cx="12" cy="12" r="1.2" fill="currentColor"></circle><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor"></circle><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"></circle></svg>`;
    }
  }

  /**
   * Gera um QR Code vetorial (SVG puro, 21x21) determinístico a partir do código KTF-XXXX
   */
  function generateQrSvg(code) {
    const size = 21;
    const grid = Array.from({ length: size }, () => Array(size).fill(false));
    const reserved = Array.from({ length: size }, () => Array(size).fill(false));

    function placeFinder(rowOffset, colOffset) {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = rowOffset + r;
          const cc = colOffset + c;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          reserved[rr][cc] = true;
          const isOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (r === 0 || r === 6 || c === 0 || c === 6);
          const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[rr][cc] = isOuter || isInner;
        }
      }
    }

    placeFinder(0, 0);
    placeFinder(0, size - 7);
    placeFinder(size - 7, 0);

    // Linhas de timing padrão QR
    for (let i = 8; i < size - 8; i++) {
      reserved[6][i] = true;
      reserved[i][6] = true;
      grid[6][i] = i % 2 === 0;
      grid[i][6] = i % 2 === 0;
    }

    // PRNG determinístico baseado no código da reserva
    let hash = 2166136261;
    const str = String(code || 'KTF-8492');
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (reserved[r][c]) continue;
        hash ^= (r * 31 + c * 17) & 0xff;
        hash = Math.imul(hash, 16777619);
        grid[r][c] = ((hash >>> 3) & 1) === 1;
      }
    }

    const rects = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c]) {
          rects.push(`<rect x="${c}" y="${r}" width="1" height="1" fill="#1B1523"/>`);
        }
      }
    }

    return `<svg viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="QR Code ${escapeHtml(code)}">
      <rect width="${size}" height="${size}" fill="#FFFFFF"/>
      ${rects.join('')}
    </svg>`;
  }

  /* ==========================================================================
     Tela 0: Onboarding / Login Corporativo
     ========================================================================== */
  function renderOnboarding(user) {
    return `
      <div class="onboarding-hero">
        <div class="onboarding-logo-wrap">
          <img src="img/kultfy-logo.png" alt="Kultfy" class="onboarding-logo">
        </div>
        <h1 class="onboarding-tagline">Desconecte das telas. Experimente novos hobbies sem mensalidade.</h1>
        <p class="onboarding-sub">Acesse estúdios de música, cerâmica, culinária e board games usando seu benefício cultural corporativo.</p>
        <div class="onboarding-pillars">
          <span class="badge badge--success">✓ Material Incluso</span>
          <span class="badge badge--warning">🕒 Horários Flexíveis</span>
          <span class="badge badge--primary">👥 Turmas &amp; Bancadas</span>
        </div>
      </div>

      <form class="onboarding-card" data-action="login-form">
        <div class="field-group">
          <label class="field-label" for="corporateEmailInput">E-mail corporativo</label>
          <input
            id="corporateEmailInput"
            name="email"
            type="email"
            class="field-input"
            value="${escapeHtml(user.email)}"
            autocomplete="email"
            required
          >
        </div>

        <div class="benefit-preview">
          <span>🏢 ${escapeHtml(user.company)}</span>
          <span class="display-num">⚡ ${escapeHtml(user.monthlyAllowance)} créditos/mês</span>
        </div>

        <button type="submit" class="btn btn--primary btn--block">
          Entrar com Benefício Corporativo
        </button>
      </form>
    `;
  }

  /* ==========================================================================
     Tela 1: Explorar (Home)
     ========================================================================== */
  function filterExperiences(experiences, filters) {
    const q = normalizeText(filters.searchQuery || '').trim();
    const cat = filters.selectedCategory || 'Todas';
    const onlyOffPeak = Boolean(filters.onlyOffPeak);

    return experiences.filter((exp) => {
      if (cat !== 'Todas' && exp.category !== cat) {
        return false;
      }
      if (onlyOffPeak && !exp.slots.some((s) => s.isOffPeak)) {
        return false;
      }
      if (q) {
        const haystack = normalizeText(
          `${exp.title} ${exp.partner} ${exp.neighborhood} ${exp.category} ${exp.format}`
        );
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }

  function renderExploreCardsHtml(experiences, filters) {
    const filtered = filterExperiences(experiences, filters);

    const headerHtml = `
      <div class="section-header">
        <h2 class="section-header__title">Experiências perto de você</h2>
        <span class="section-header__count">${filtered.length} ${filtered.length === 1 ? 'opção' : 'opções'}</span>
      </div>
    `;

    if (filtered.length === 0) {
      return `
        ${headerHtml}
        <div class="empty-state">
          <p class="empty-state__title">Nenhuma experiência encontrada</p>
          <p class="empty-state__desc">Tente limpar a busca ou desativar os filtros para explorar todo o catálogo.</p>
          <button type="button" class="btn btn--secondary" data-action="clear-filters">
            Limpar filtros
          </button>
        </div>
      `;
    }

    const cardsHtml = filtered
      .map((exp) => {
        const hasOffPeak = exp.slots.some((s) => s.isOffPeak);
        return `
          <button
            type="button"
            class="exp-card"
            data-action="open-experience"
            data-id="${escapeHtml(exp.id)}"
            aria-label="Ver detalhes de ${escapeHtml(exp.title)}"
          >
            <div class="exp-card__cover" style="background: ${escapeHtml(exp.coverGradient)};">
              ${getCategorySvg(exp.iconKey)}
              <div class="exp-card__badges">
                <span class="badge badge--success">✓ Material Incluso</span>
                <span class="badge badge--dark">${escapeHtml(exp.category)}</span>
              </div>
              ${hasOffPeak
            ? `<span class="badge badge--warning exp-card__offpeak-tag">🕒 Horário Alternativo</span>`
            : `<span></span>`
          }
            </div>

            <div class="exp-card__body">
              <div class="exp-card__top">
                <h3 class="exp-card__title">${escapeHtml(exp.title)}</h3>
                <span class="exp-card__rating">
                  <span class="exp-card__rating-star" aria-hidden="true">★</span>
                  ${escapeHtml(exp.rating.toFixed(1))}
                </span>
              </div>

              <p class="exp-card__partner">
                ${escapeHtml(exp.partner)} · ${escapeHtml(exp.neighborhood)} · ${escapeHtml(exp.distance)}
              </p>

              <div class="exp-card__footer">
                <span class="exp-card__meta">${escapeHtml(exp.format)} · ${escapeHtml(exp.durationMinutes)} min</span>
                <span class="exp-card__price">${escapeHtml(exp.creditsCost)} créditos</span>
              </div>
            </div>
          </button>
        `;
      })
      .join('');

    return `${headerHtml}<div class="exp-list">${cardsHtml}</div>`;
  }

  function renderExplore(state, filters) {
    const { CATEGORIES, EXPERIENCES } = window.Kultfy.data;
    const firstName = String(state.user.name || 'Lucas').split(' ')[0];

    const categoriesHtml = CATEGORIES.map((cat) => {
      const isActive = (filters.selectedCategory || 'Todas') === cat;
      return `
        <button
          type="button"
          class="chip ${isActive ? 'is-active' : ''}"
          data-action="select-category"
          data-category="${escapeHtml(cat)}"
          aria-pressed="${isActive}"
        >
          ${escapeHtml(cat)}
        </button>
      `;
    }).join('');

    const offPeakActive = Boolean(filters.onlyOffPeak);

    return `
      <div class="view-stack">
        <section class="greeting-banner" aria-label="Resumo do benefício">
          <h1 class="greeting-banner__title">Olá, ${escapeHtml(firstName)} 👋 — Que tal sair das telas hoje?</h1>
          <div class="greeting-banner__meta">
            <span>Subsídio ${escapeHtml(state.user.company)} ativo</span>
            <span class="greeting-banner__pill">1 crédito = R$ 1,00</span>
          </div>
        </section>

        <div class="search-box">
          <svg class="search-box__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <label for="exploreSearchInput" class="sr-only">Buscar experiências</label>
          <input
            id="exploreSearchInput"
            type="search"
            class="search-box__input"
            placeholder="Buscar aula, estúdio ou bairro..."
            value="${escapeHtml(filters.searchQuery || '')}"
            data-role="explore-search"
          >
          ${filters.searchQuery
        ? `<button type="button" class="search-box__clear" data-action="clear-search" aria-label="Limpar busca">✕</button>`
        : ''
      }
        </div>

        <div class="category-carousel" role="region" aria-label="Filtrar por categoria">
          ${categoriesHtml}
        </div>

        <button
          type="button"
          class="chip chip--offpeak ${offPeakActive ? 'is-active' : ''}"
          data-action="toggle-offpeak"
          aria-pressed="${offPeakActive}"
        >
          <span>🕒 Horário de Almoço / Noite</span>
          <span class="badge badge--warning">Horário Ocioso</span>
        </button>

        <div id="exploreResultsRegion" class="view-stack">
          ${renderExploreCardsHtml(EXPERIENCES, filters)}
        </div>
      </div>
    `;
  }

  /* ==========================================================================
     Tela 2: Detalhes da Experiência & Agendamento (Bottom Sheet)
     ========================================================================== */
  function renderExperienceSheet(exp, state, selectedSlotId) {
    const balance = state.user.creditsBalance;
    const cost = exp.creditsCost;
    const remaining = balance - cost;
    const isInsufficient = remaining < 0;

    const includedHtml = exp.includedItems
      .map((item) => `<li><span aria-hidden="true">✓</span> <span>${escapeHtml(item)}</span></li>`)
      .join('');

    const slotsHtml = exp.slots
      .map((slot) => {
        const isSelected = selectedSlotId === slot.id;
        const alreadyBooked = window.Kultfy.state.hasActiveBooking(exp.id, slot.id);
        return `
          <button
            type="button"
            class="slot-btn ${isSelected ? 'is-selected' : ''}"
            data-action="select-slot"
            data-slot-id="${escapeHtml(slot.id)}"
            aria-pressed="${isSelected}"
          >
            <span class="slot-btn__time">${escapeHtml(slot.label)}</span>
            <span style="display: inline-flex; align-items: center; gap: 6px;">
              ${slot.isOffPeak ? `<span class="badge badge--warning">Horário Ocioso</span>` : ''}
              ${alreadyBooked ? `<span class="badge badge--primary">Já reservado</span>` : ''}
            </span>
          </button>
        `;
      })
      .join('');

    const insufficientAlertHtml = isInsufficient
      ? `
        <div class="insufficient-box" role="alert">
          <p class="insufficient-box__text">
            Você tem ${escapeHtml(balance)} créditos e esta experiência custa ${escapeHtml(cost)} créditos (faltam ${escapeHtml(Math.abs(remaining))} créditos).
          </p>
          <button type="button" class="btn btn--secondary btn--block" data-action="open-quick-topup">
            ⚡ Adicionar créditos avulsos (Pay-per-use)
          </button>
        </div>
      `
      : '';

    return `
      <div class="overlay-backdrop" data-action="close-sheet"></div>
      <section
        class="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheetExpTitle"
      >
        <div class="sheet__scroll">
          <div class="sheet__banner" style="background: ${escapeHtml(exp.coverGradient)};">
            ${getCategorySvg(exp.iconKey)}
            <div class="sheet__banner-top">
              <button type="button" class="icon-btn" data-action="close-sheet" aria-label="Voltar">
                ←
              </button>
              <span class="sheet__rating-pill">★ ${escapeHtml(exp.rating.toFixed(1))} (${escapeHtml(exp.reviewsCount)})</span>
            </div>
            <div style="z-index: 1;">
              <span class="badge badge--dark">${escapeHtml(exp.category)}</span>
            </div>
          </div>

          <div class="sheet__body">
            <div>
              <h2 class="sheet__title" id="sheetExpTitle">${escapeHtml(exp.title)}</h2>
              <p class="sheet__subtitle">
                ${escapeHtml(exp.partner)} · ${escapeHtml(exp.neighborhood)} (${escapeHtml(exp.distance)})
              </p>
            </div>

            <p style="font-size: 13px; color: var(--color-text-secondary);">
              ${escapeHtml(exp.description)}
            </p>

            <div class="info-pills">
              <span class="info-pill">⏱ ${escapeHtml(exp.durationMinutes)} min</span>
              <span class="info-pill">👥 ${escapeHtml(exp.format)}</span>
              <span class="info-pill">🌱 ${escapeHtml(exp.level)}</span>
            </div>

            <div class="value-box">
              <h3 class="value-box__title">
                <span aria-hidden="true">🎒</span>
                <span>Tudo incluso no local — você não precisa comprar nada</span>
              </h3>
              <ul class="included-list">
                ${includedHtml}
              </ul>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
              <h3 class="section-header__title">Escolha o melhor horário</h3>
              <div class="slot-grid">
                ${slotsHtml}
              </div>
            </div>

            ${insufficientAlertHtml}
          </div>
        </div>

        <div class="sheet__cta-bar">
          <div class="sheet__cost">
            <span class="sheet__cost-main">${escapeHtml(cost)} créditos</span>
            <span class="sheet__cost-sub ${isInsufficient ? 'is-danger' : ''}">
              ${isInsufficient
        ? `Saldo atual: ${escapeHtml(balance)} créditos`
        : `Restam ${escapeHtml(remaining)} créditos`
      }
            </span>
          </div>

          <button
            type="button"
            class="btn btn--primary"
            data-action="confirm-booking"
            data-exp-id="${escapeHtml(exp.id)}"
            ${selectedSlotId ? '' : 'disabled'}
          >
            Confirmar Reserva
          </button>
        </div>
      </section>
    `;
  }

  /* ==========================================================================
     Tela 3: Minha Agenda & Check-in
     ========================================================================== */
  function renderAgenda(state, activeSubTab) {
    const subTab = activeSubTab === 'historico' ? 'historico' : 'proximas';
    const upcoming = state.bookings.filter((b) => b.status === 'CONFIRMADO');
    const history = state.bookings.filter((b) => b.status !== 'CONFIRMADO');

    const tabsHtml = `
      <div class="segmented-tabs" role="tablist" aria-label="Filtro de reservas">
        <button
          type="button"
          role="tab"
          aria-selected="${subTab === 'proximas'}"
          class="segmented-tabs__btn ${subTab === 'proximas' ? 'is-active' : ''}"
          data-action="agenda-subtab"
          data-subtab="proximas"
        >
          Próximas (${upcoming.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected="${subTab === 'historico'}"
          class="segmented-tabs__btn ${subTab === 'historico' ? 'is-active' : ''}"
          data-action="agenda-subtab"
          data-subtab="historico"
        >
          Histórico (${history.length})
        </button>
      </div>
    `;

    let listHtml = '';

    if (subTab === 'proximas') {
      if (upcoming.length === 0) {
        listHtml = `
          <div class="empty-state">
            <p class="empty-state__title">Nenhuma experiência agendada</p>
            <p class="empty-state__desc">Escolha um ateliê ou estúdio na aba Explorar e reserve em poucos segundos sem mensalidade.</p>
            <button type="button" class="btn btn--primary" data-action="goto-tab" data-tab="explorar">
              Explorar experiências
            </button>
          </div>
        `;
      } else {
        listHtml = upcoming
          .map(
            (b) => `
              <article class="booking-card">
                <div class="booking-card__top">
                  <div>
                    <h2 class="booking-card__title">${escapeHtml(b.title)}</h2>
                    <p class="booking-card__partner">${escapeHtml(b.partner)} · ${escapeHtml(b.neighborhood)}</p>
                  </div>
                  <span class="badge badge--success">Confirmado</span>
                </div>

                <div class="booking-card__slot">
                  <span>🗓 ${escapeHtml(b.slotLabel)}</span>
                  <span class="display-num">${escapeHtml(b.creditsCost)} créditos</span>
                </div>

                <div class="booking-card__actions">
                  <button
                    type="button"
                    class="btn btn--primary btn--block"
                    data-action="open-checkin"
                    data-booking-id="${escapeHtml(b.id)}"
                  >
                    Fazer Check-in (QR Code)
                  </button>
                  <button
                    type="button"
                    class="btn btn--danger-outline btn--block"
                    data-action="cancel-booking"
                    data-booking-id="${escapeHtml(b.id)}"
                  >
                    Cancelar reserva (estorno 100%)
                  </button>
                </div>
              </article>
            `
          )
          .join('');
      }
    } else {
      if (history.length === 0) {
        listHtml = `
          <div class="empty-state">
            <p class="empty-state__title">Seu histórico ainda está vazio</p>
            <p class="empty-state__desc">Suas aulas concluídas via check-in e eventuais cancelamentos aparecerão aqui.</p>
          </div>
        `;
      } else {
        listHtml = history
          .map((b) => {
            const isDone = b.status === 'CONCLUIDO';
            const statusBadge = isDone
              ? `<span class="badge badge--primary">Concluído · +${escapeHtml(b.durationMinutes)} min offline</span>`
              : `<span class="badge badge--danger">Cancelado · Estornado</span>`;

            let reviewSection = '';
            if (isDone) {
              if (b.review) {
                const stars = '★'.repeat(b.review.rating) + '☆'.repeat(5 - b.review.rating);
                const tagsText = b.review.tags.length > 0 ? b.review.tags.map(escapeHtml).join(' · ') : 'Sem tags adicionais';
                reviewSection = `
                  <div class="booking-card__review">
                    <strong style="color: #F59E0B; font-size: 14px;">${stars}</strong>
                    <span>${tagsText}</span>
                  </div>
                `;
              } else {
                reviewSection = `
                  <button
                    type="button"
                    class="btn btn--secondary btn--block"
                    data-action="open-review"
                    data-booking-id="${escapeHtml(b.id)}"
                  >
                    Avaliar experiência
                  </button>
                `;
              }
            }

            return `
              <article class="booking-card">
                <div class="booking-card__top">
                  <div>
                    <h2 class="booking-card__title">${escapeHtml(b.title)}</h2>
                    <p class="booking-card__partner">${escapeHtml(b.partner)} · ${escapeHtml(b.slotLabel)}</p>
                  </div>
                  ${statusBadge}
                </div>
                ${reviewSection}
              </article>
            `;
          })
          .join('');
      }
    }

    return `
      <div class="view-stack">
        <div class="section-header">
          <h1 class="section-header__title" style="font-size: 18px;">Minha Agenda</h1>
          <span class="section-header__count">Check-in sem fricção</span>
        </div>
        ${tabsHtml}
        <div class="view-stack">
          ${listHtml}
        </div>
      </div>
    `;
  }

  /* ==========================================================================
     Modais: Check-in QR Code, Avaliação Pós-Experiência e Recarga Pay-per-use
     ========================================================================== */
  function renderCheckInModal(booking) {
    return `
      <div class="overlay-backdrop" data-action="close-modal"></div>
      <section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="checkinModalTitle">
        <div class="modal-card__header">
          <h2 class="modal-card__title" id="checkinModalTitle">Check-in Presencial</h2>
          <button type="button" class="icon-btn" data-action="close-modal" aria-label="Fechar modal">✕</button>
        </div>

        <p style="font-size: 13px; color: var(--color-text-secondary);">
          <strong>${escapeHtml(booking.title)}</strong><br>
          ${escapeHtml(booking.partner)} · ${escapeHtml(booking.slotLabel)}
        </p>

        <div class="qr-box">
          <div class="qr-svg-wrap">
            ${generateQrSvg(booking.code)}
          </div>
          <span class="qr-code-tag">${escapeHtml(booking.code)}</span>
          <p style="font-size: 12px; color: var(--color-text-secondary); text-align: center;">
            Apresente na recepção do estúdio — equipamento e materiais já estão separados para você.
          </p>
        </div>

        <button
          type="button"
          class="btn btn--success btn--block"
          data-action="simulate-checkin"
          data-booking-id="${escapeHtml(booking.id)}"
        >
          ✓ Simular Validação na Recepção
        </button>
      </section>
    `;
  }

  function renderReviewModal(booking, reviewDraft) {
    const rating = reviewDraft.rating || 5;
    const selectedTags = reviewDraft.tags || [];
    const { FEEDBACK_TAGS } = window.Kultfy.data;

    const starsHtml = [1, 2, 3, 4, 5]
      .map(
        (num) => `
          <button
            type="button"
            class="star-btn ${num <= rating ? 'is-active' : ''}"
            data-action="pick-star"
            data-star="${num}"
            aria-label="${num} ${num === 1 ? 'estrela' : 'estrelas'}"
            aria-pressed="${num === rating}"
          >
            ★
          </button>
        `
      )
      .join('');

    const tagsHtml = FEEDBACK_TAGS.map((tag) => {
      const isSelected = selectedTags.includes(tag);
      return `
        <button
          type="button"
          class="chip ${isSelected ? 'is-active' : ''}"
          data-action="toggle-review-tag"
          data-tag="${escapeHtml(tag)}"
          aria-pressed="${isSelected}"
        >
          ${escapeHtml(tag)}
        </button>
      `;
    }).join('');

    return `
      <div class="overlay-backdrop" data-action="close-modal"></div>
      <section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="reviewModalTitle">
        <div class="modal-card__header">
          <h2 class="modal-card__title" id="reviewModalTitle">Como foi sua experiência?</h2>
          <button type="button" class="icon-btn" data-action="close-modal" aria-label="Fechar avaliação">✕</button>
        </div>

        <div class="badge badge--success" style="align-self: flex-start;">
          ✓ Check-in validado · +${escapeHtml(booking.durationMinutes)} min longe das telas
        </div>

        <p style="font-size: 13px; color: var(--color-text-secondary);">
          Avalie <strong>${escapeHtml(booking.title)}</strong> em ${escapeHtml(booking.partner)}:
        </p>

        <div class="stars-picker" role="group" aria-label="Nota de 1 a 5 estrelas">
          ${starsHtml}
        </div>

        <div class="feedback-chips">
          ${tagsHtml}
        </div>

        <button
          type="button"
          class="btn btn--primary btn--block"
          data-action="submit-review"
          data-booking-id="${escapeHtml(booking.id)}"
        >
          Enviar Avaliação
        </button>
      </section>
    `;
  }

  function renderTopUpModal(preselectedAmount) {
    const { TOPUP_OPTIONS } = window.Kultfy.data;
    const chosen = TOPUP_OPTIONS.includes(Number(preselectedAmount)) ? Number(preselectedAmount) : 50;

    const optionsHtml = TOPUP_OPTIONS.map((amt) => {
      const active = amt === chosen;
      return `
        <button
          type="button"
          class="topup-btn"
          style="${active ? 'border-color: var(--color-primary); background-color: var(--color-primary-soft);' : ''}"
          data-action="select-topup-modal"
          data-amount="${amt}"
          aria-pressed="${active}"
        >
          <span class="topup-btn__credits">+${amt}</span>
          <span class="topup-btn__brl">R$ ${amt},00</span>
        </button>
      `;
    }).join('');

    return `
      <div class="overlay-backdrop" data-action="close-modal"></div>
      <section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="topupModalTitle">
        <div class="modal-card__header">
          <h2 class="modal-card__title" id="topupModalTitle">Recarga Avulsa (Pay-per-use)</h2>
          <button type="button" class="icon-btn" data-action="close-modal" aria-label="Fechar recarga">✕</button>
        </div>

        <p style="font-size: 13px; color: var(--color-text-secondary);">
          Complemente seu subsídio corporativo a qualquer momento, sem assinatura e sem fidelidade (<strong>1 crédito = R$ 1,00</strong>).
        </p>

        <div class="topup-grid">
          ${optionsHtml}
        </div>

        <button
          type="button"
          class="btn btn--primary btn--block"
          data-action="confirm-topup"
          data-amount="${chosen}"
        >
          Confirmar +${chosen} créditos (R$ ${chosen},00)
        </button>
      </section>
    `;
  }

  /* ==========================================================================
     Tela 4: Carteira & Benefício Corporativo
     ========================================================================== */
  function renderWallet(state) {
    const usage = window.Kultfy.state.getAllowanceUsage();
    const { TOPUP_OPTIONS } = window.Kultfy.data;
    const balance = state.user.creditsBalance;

    const topupButtonsHtml = TOPUP_OPTIONS.map(
      (amt) => `
        <button
          type="button"
          class="topup-btn"
          data-action="open-topup-confirm"
          data-amount="${amt}"
        >
          <span class="topup-btn__credits">+${amt} créditos</span>
          <span class="topup-btn__brl">R$ ${amt},00</span>
        </button>
      `
    ).join('');

    const txHtml = state.transactions
      .map((tx) => {
        const isPositive = tx.amount > 0;
        const sign = isPositive ? '+' : '';
        const iconChar = tx.type === 'REFUND' ? '↩' : isPositive ? '⚡' : '🎟';
        return `
          <div class="tx-item">
            <div class="tx-item__left">
              <span class="tx-item__icon ${isPositive ? 'tx-item__icon--in' : 'tx-item__icon--out'}" aria-hidden="true">
                ${iconChar}
              </span>
              <div class="tx-item__info">
                <p class="tx-item__title">${escapeHtml(tx.title)}</p>
                <p class="tx-item__date">${escapeHtml(tx.dateLabel)}</p>
              </div>
            </div>
            <span class="tx-item__amount ${isPositive ? 'tx-item__amount--in' : 'tx-item__amount--out'}">
              ${sign}${escapeHtml(tx.amount)} cr
            </span>
          </div>
        `;
      })
      .join('');

    return `
      <div class="view-stack">
        <section class="wallet-card" aria-label="Cartão de Benefício Corporativo">
          <div class="wallet-card__top">
            <span class="wallet-card__company">🏢 ${escapeHtml(state.user.company)}</span>
            <span class="wallet-card__plan">Benefício RH</span>
          </div>

          <div>
            <p class="wallet-card__balance-label">Saldo disponível</p>
            <p class="wallet-card__balance">${escapeHtml(balance)} créditos</p>
            <p class="wallet-card__equiv">Equivale a R$ ${escapeHtml(balance)},00 · 1 crédito = R$ 1,00</p>
          </div>

          <div class="wallet-progress">
            <div class="wallet-progress__labels">
              <span>Uso do subsídio mensal</span>
              <span class="display-num">${escapeHtml(usage.used)} de ${escapeHtml(usage.allowance)} créditos usados</span>
            </div>
            <div class="progress-track" role="progressbar" aria-valuenow="${usage.used}" aria-valuemin="0" aria-valuemax="${usage.allowance}">
              <div class="progress-fill" style="width: ${usage.percent}%;"></div>
            </div>
          </div>
        </section>

        <section class="surface-box">
          <div>
            <h2 class="section-header__title">Recarga Pay-per-use</h2>
            <p style="font-size: 12px; color: var(--color-text-secondary); margin-top: 2px;">
              Adicione créditos avulsos via PIX ou cartão sem plano recorrente.
            </p>
          </div>
          <div class="topup-grid">
            ${topupButtonsHtml}
          </div>
        </section>

        <section class="surface-box">
          <div class="section-header">
            <h2 class="section-header__title">Extrato de Movimentações</h2>
            <span class="section-header__count">${state.transactions.length} lançamentos</span>
          </div>
          <div class="tx-list">
            ${txHtml}
          </div>
        </section>
      </div>
    `;
  }

  /* ==========================================================================
     Tela 5: Perfil & Impacto de Bem-Estar
     ========================================================================== */
  function renderProfile(state) {
    const { user } = state;
    const { INTEREST_OPTIONS } = window.Kultfy.data;
    const completedCount = state.bookings.filter((b) => b.status === 'CONCLUIDO').length;

    const interestsHtml = INTEREST_OPTIONS.map((item) => {
      const active = user.interests.includes(item);
      return `
        <button
          type="button"
          class="chip ${active ? 'is-active' : ''}"
          data-action="toggle-interest"
          data-interest="${escapeHtml(item)}"
          aria-pressed="${active}"
        >
          ${active ? '✓ ' : '+ '}${escapeHtml(item)}
        </button>
      `;
    }).join('');

    return `
      <div class="view-stack">
        <section class="profile-card">
          <div class="avatar-circle" aria-hidden="true">${escapeHtml(getInitials(user.name))}</div>
          <div class="profile-card__info">
            <h1 class="profile-card__name">${escapeHtml(user.name)}</h1>
            <p class="profile-card__role">${escapeHtml(user.role)} · ${escapeHtml(user.company)}</p>
            <p class="profile-card__role">${escapeHtml(user.email)}</p>
            <div style="margin-top: 4px;">
              <span class="badge badge--success">✓ Benefício Corporativo Ativo</span>
            </div>
          </div>
        </section>

        <div class="section-header">
          <h2 class="section-header__title">Impacto de Bem-Estar &amp; Saúde Mental</h2>
        </div>

        <section class="wellness-grid" aria-label="Métricas de Bem-Estar">
          <div class="wellness-card">
            <span class="wellness-card__value">${escapeHtml(formatScreenFreeHours(user.screenFreeMinutes))}</span>
            <span class="wellness-card__label">Horas longe das telas</span>
            <span style="font-size: 11px; color: var(--color-text-secondary);">
              ${escapeHtml(user.screenFreeMinutes)} min acumulados (${completedCount} check-in${completedCount === 1 ? '' : 's'} no app)
            </span>
          </div>

          <div class="wellness-card">
            <span class="wellness-card__value">${escapeHtml(user.hobbiesTested.length)}</span>
            <span class="wellness-card__label">Hobbies experimentados</span>
            <span style="font-size: 11px; color: var(--color-text-secondary);">
              ${escapeHtml(user.hobbiesTested.join(', '))}
            </span>
          </div>
        </section>

        <section class="surface-box">
          <div>
            <h2 class="section-header__title">Meus Interesses Criativos</h2>
            <p style="font-size: 12px; color: var(--color-text-secondary); margin-top: 2px;">
              Toque para personalizar recomendações de ateliês parceiros.
            </p>
          </div>
          <div class="interests-wrap">
            ${interestsHtml}
          </div>
        </section>

        <div class="demo-reset-box">
          <p class="demo-reset-box__hint">Controles de apresentação (Banca / Vídeo Pitch)</p>
          <button type="button" class="btn btn--outline" data-action="reset-demo">
            ↺ Resetar Dados da Demo
          </button>
        </div>
      </div>
    `;
  }

  /* ==========================================================================
     Toasts
     ========================================================================== */
  function showToast(message, variant = 'default') {
    const region = document.getElementById('toastRegion');
    if (!region) return;

    const toast = document.createElement('div');
    const variantClass =
      variant === 'success'
        ? 'toast--success'
        : variant === 'warning'
          ? 'toast--warning'
          : variant === 'danger'
            ? 'toast--danger'
            : '';

    toast.className = `toast ${variantClass}`.trim();
    toast.textContent = message;

    region.appendChild(toast);

    window.setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 3200);
  }

  window.Kultfy.ui = {
    escapeHtml,
    generateQrSvg,
    renderOnboarding,
    renderExplore,
    renderExploreCardsHtml,
    renderExperienceSheet,
    renderAgenda,
    renderCheckInModal,
    renderReviewModal,
    renderTopUpModal,
    renderWallet,
    renderProfile,
    showToast
  };
})();
