(function () {
  const dishes = window.KULINER_DATA || [];

  const state = {
    activeStageIdx: 0,
    selectedFlavorIdx: 0,
    flavorViewMode: '3d', // '3d' | '2d'
    activeFilter: 'all',
    searchQuery: '',
    favorites: new Set(),
    cartQty: {},
    activeModalId: null,
    quiz: { type: 'berat', taste: 'pedas', context: 'ramai' },
    latestQuizDish: dishes[0] || null,
    latestSummaryText: ''
  };

  let radarChart = null;
  let toastTimer = null;

  function formatRp(n) {
    return 'Rp' + Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function showToast(msg) {
    const t = document.getElementById('toast');
    const txt = document.getElementById('toastText');
    if (!t || !txt) return;
    txt.textContent = msg;
    t.classList.remove('opacity-0', 'translate-y-3', 'pointer-events-none');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      t.classList.add('opacity-0', 'translate-y-3', 'pointer-events-none');
    }, 2400);
  }

  function loadStorage() {
    try {
      const rawFav = localStorage.getItem('kuliner_lampung_favs_v3');
      if (rawFav) state.favorites = new Set(JSON.parse(rawFav));
      const savedTheme = localStorage.getItem('kuliner_lampung_theme_v3');
      if (savedTheme === 'light') document.documentElement.classList.remove('dark');
      else document.documentElement.classList.add('dark');
    } catch (e) {}
  }

  function saveFavorites() {
    try {
      localStorage.setItem('kuliner_lampung_favs_v3', JSON.stringify(Array.from(state.favorites)));
    } catch (e) {}
  }

  function toggleFavorite(id) {
    if (state.favorites.has(id)) {
      state.favorites.delete(id);
      showToast('Dihapus dari daftar simpan');
    } else {
      state.favorites.add(id);
      showToast('Disimpan ke daftar favorit');
    }
    saveFavorites();
    updateFavBadge();
    renderCatalogRows();
    if (state.activeModalId === id) updateModalFavUI(id);
  }

  function updateFavBadge() {
    const b = document.getElementById('favCountBadge');
    if (b) b.textContent = String(state.favorites.size);
  }

  /* ---- 1. Interactive 3D Orbital Coverflow Stage (15 Dishes) ---- */
  function circularOffset(idx, active, total) {
    let diff = idx - active;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  }

  function buildStage3DCards() {
    const track = document.getElementById('stage3dTrack');
    if (!track) return;

    track.innerHTML = dishes.map((item, idx) => `
      <div class="stage-3d-card border border-stone-400/35 dark:border-[#2F3A32] bg-botanic-900 overflow-hidden"
           data-card-idx="${idx}" data-offset="hidden">
        <img src="${item.image}" alt="${item.name}" draggable="false"
             class="w-full h-full object-cover pointer-events-none select-none" />
        <div class="stage-3d-glare"></div>
        <div class="absolute inset-0 bg-gradient-to-t from-[#0F1410]/90 via-[#0F1410]/20 to-transparent pointer-events-none"></div>
        <div class="absolute top-3.5 left-4 right-4 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-brass-300 pointer-events-none">
          <span>${item.num} / ${String(dishes.length).padStart(2, '0')} · ${item.region}</span>
          <span class="px-2 py-0.5 bg-[#151A16]/75 border border-brass-400/35 text-brass-200">${item.group === 'berat' ? 'Utama' : item.group === 'tradisional' ? 'Tradisional' : 'Oleh-Oleh'}</span>
        </div>
        <div class="absolute bottom-0 inset-x-0 p-4 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div>
            <p class="text-[10px] uppercase tracking-[0.18em] text-brass-300">${item.categoryLabel}</p>
            <h2 class="font-editorial text-2xl sm:text-4xl font-semibold text-[#F6F1E7] leading-tight mt-0.5">${item.name}</h2>
            <p class="text-xs text-stone-300 mt-1 line-clamp-1 max-w-md">${item.shortDesc}</p>
          </div>
          <div class="flex items-center gap-3 shrink-0">
            <span class="text-xs font-medium text-stone-200 hidden sm:inline">${item.priceDisplay}</span>
            <button type="button" data-stage-detail="${item.id}"
              class="stage-detail-trigger px-3.5 py-2 bg-[#F4EFE4] text-botanic-950 text-xs font-semibold hover:bg-brass-200 transition-colors">
              Baca Detail
            </button>
          </div>
        </div>
      </div>
    `).join('');

    // Interactive 3D tilt on active center card
    track.addEventListener('pointermove', (e) => {
      const center = track.querySelector('.stage-3d-card[data-offset="0"]');
      if (!center) return;
      const rect = center.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      center.style.setProperty('--mx', `${(nx + 0.5) * 100}%`);
      center.style.setProperty('--my', `${(ny + 0.5) * 100}%`);
      center.style.transform = `translate(-50%, -50%) translateZ(18px) rotateY(${nx * 10}deg) rotateX(${-ny * 7}deg) scale(1.01)`;
    });

    track.addEventListener('pointerleave', () => {
      const center = track.querySelector('.stage-3d-card[data-offset="0"]');
      if (center) center.style.transform = 'translate(-50%, -50%) translateZ(0px) rotateY(0deg) rotateX(0deg) scale(1)';
    });

    // Drag / swipe horizontal to orbit 3D stage
    let dragStartX = null;
    track.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.stage-detail-trigger')) return;
      dragStartX = e.clientX;
    });
    track.addEventListener('pointerup', (e) => {
      if (dragStartX === null) return;
      const dx = e.clientX - dragStartX;
      dragStartX = null;
      if (Math.abs(dx) > 42) {
        stepStage(dx < 0 ? 1 : -1);
      }
    });

    track.addEventListener('click', (e) => {
      const detailBtn = e.target.closest('.stage-detail-trigger');
      if (detailBtn) {
        e.stopPropagation();
        openFoodModal(detailBtn.getAttribute('data-stage-detail'));
        return;
      }
      const card = e.target.closest('.stage-3d-card');
      if (!card) return;
      const idx = Number(card.getAttribute('data-card-idx'));
      if (idx !== state.activeStageIdx) setStage(idx);
    });
  }

  function updateStage3DPositions() {
    const cards = document.querySelectorAll('.stage-3d-card');
    const total = dishes.length;
    const isSmall = window.innerWidth < 640;

    cards.forEach((card) => {
      const idx = Number(card.getAttribute('data-card-idx'));
      const diff = circularOffset(idx, state.activeStageIdx, total);

      if (diff === 0) {
        card.setAttribute('data-offset', '0');
        card.style.transform = 'translate(-50%, -50%) translateX(0%) translateZ(0px) rotateY(0deg) scale(1)';
      } else if (Math.abs(diff) === 1) {
        card.setAttribute('data-offset', String(diff));
        const tx = isSmall ? diff * 68 : diff * 56;
        card.style.transform = `translate(-50%, -50%) translateX(${tx}%) translateZ(-175px) rotateY(${-diff * 34}deg) scale(0.84)`;
      } else if (Math.abs(diff) === 2) {
        card.setAttribute('data-offset', String(diff));
        const tx = isSmall ? diff * 95 : diff * 94;
        card.style.transform = `translate(-50%, -50%) translateX(${tx}%) translateZ(-320px) rotateY(${-diff * 48}deg) scale(0.68)`;
      } else {
        card.setAttribute('data-offset', 'hidden');
        const dir = diff > 0 ? 1 : -1;
        card.style.transform = `translate(-50%, -50%) translateX(${dir * 115}%) translateZ(-440px) rotateY(${-dir * 55}deg) scale(0.55)`;
      }
    });
  }

  function renderStageStrip() {
    const wrap = document.getElementById('stageStrip');
    if (!wrap) return;
    wrap.innerHTML = dishes.map((item, idx) => {
      const active = idx === state.activeStageIdx;
      return `
        <button type="button" data-stage-idx="${idx}"
          class="stage-strip-btn shrink-0 px-3 py-2 text-left border transition-colors ${
            active
              ? 'bg-stone-900 text-stone-50 border-stone-900 dark:bg-[#F4EFE4] dark:text-botanic-950 dark:border-[#F4EFE4]'
              : 'border-stone-400/35 dark:border-[#2A332C] text-stone-600 dark:text-stone-400 hover:border-brass-400'
          }">
          <span class="text-[10px] tracking-[0.14em] uppercase opacity-75 mr-1.5">${item.num}</span>
          <span class="text-xs font-medium">${item.shortTitle}</span>
        </button>
      `;
    }).join('');
  }

  function setStage(idx) {
    const total = dishes.length;
    state.activeStageIdx = ((idx % total) + total) % total;
    updateStage3DPositions();
    renderStageStrip();
    const counter = document.getElementById('stageCounter');
    if (counter) counter.textContent = `${String(state.activeStageIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    if (window.Kuliner3D) window.Kuliner3D.pulseHero();
  }

  function stepStage(delta) {
    setStage(state.activeStageIdx + delta);
  }

  /* ---- 2. Interactive 3D Flavor Crystal + Chart.js Radar ---- */
  function renderFlavorTabs() {
    const wrap = document.getElementById('flavorTabs');
    if (!wrap) return;
    wrap.innerHTML = dishes.map((item, idx) => {
      const active = idx === state.selectedFlavorIdx;
      return `
        <button type="button" data-flavor-idx="${idx}"
          class="flavor-tab px-3 py-1.5 text-[11px] font-medium border transition-colors ${
            active
              ? 'bg-stone-900 text-stone-50 border-stone-900 dark:bg-[#F4EFE4] dark:text-botanic-950 dark:border-[#F4EFE4]'
              : 'border-stone-400/40 dark:border-[#2E3830] text-stone-600 dark:text-stone-300 hover:border-brass-400'
          }">
          ${item.num} · ${item.shortTitle}
        </button>
      `;
    }).join('');
  }

  function renderFlavorBars(fp) {
    const wrap = document.getElementById('flavorBars');
    if (!wrap) return;
    const rows = [
      { label: 'Pedas', val: fp.pedas },
      { label: 'Gurih', val: fp.gurih },
      { label: 'Asam Segar', val: fp.asam },
      { label: 'Manis Legit', val: fp.manis },
      { label: 'Aroma Rempah', val: fp.rempah }
    ];
    wrap.innerHTML = rows.map(r => `
      <div class="space-y-1">
        <div class="flex justify-between text-[11px]">
          <span class="text-stone-600 dark:text-stone-400">${r.label}</span>
          <span class="tabular-nums font-medium text-stone-900 dark:text-[#EFEAE0]">${r.val}</span>
        </div>
        <div class="h-1 w-full bg-stone-400/25 dark:bg-[#262E28] overflow-hidden">
          <div class="h-full bg-brass-400 transition-all duration-500" style="width:${r.val}%"></div>
        </div>
      </div>
    `).join('');
  }

  function setFlavorViewMode(mode) {
    state.flavorViewMode = mode;
    const panel3d = document.getElementById('flavor3dPanel');
    const panel2d = document.getElementById('flavor2dPanel');
    const btn3d = document.getElementById('view3dBtn');
    const btn2d = document.getElementById('view2dBtn');
    const hint = document.getElementById('flavorModeHint');

    const activeCls = 'px-3 py-1 text-[11px] font-semibold bg-stone-900 text-stone-50 dark:bg-[#F4EFE4] dark:text-botanic-950 transition-colors';
    const idleCls = 'px-3 py-1 text-[11px] font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors';

    if (mode === '3d') {
      panel3d.classList.remove('hidden');
      panel2d.classList.add('hidden');
      if (btn3d) btn3d.className = activeCls;
      if (btn2d) btn2d.className = idleCls;
      if (hint) hint.textContent = 'Seret kristal untuk memutar 360°';
      if (window.Kuliner3D) window.Kuliner3D.resizeCrystal();
    } else {
      panel3d.classList.add('hidden');
      panel2d.classList.remove('hidden');
      if (btn3d) btn3d.className = idleCls;
      if (btn2d) btn2d.className = activeCls;
      if (hint) hint.textContent = 'Grafik Radar 5 Sumbu (Chart.js)';
      renderFlavorRadar();
    }
  }

  function renderFlavorRadar() {
    const dish = dishes[state.selectedFlavorIdx] || dishes[0];
    if (!dish) return;
    document.getElementById('flavorDishName').textContent = dish.name;
    document.getElementById('flavorDishDesc').textContent = dish.fullDesc;
    document.getElementById('flavorOrigin').textContent = dish.origin;
    document.getElementById('flavorPairing').textContent = dish.pairing;
    document.getElementById('flavorNotes').textContent = dish.tasteNotes;
    renderFlavorTabs();
    renderFlavorBars(dish.flavorProfile);

    if (window.Kuliner3D) {
      window.Kuliner3D.setCrystalProfile(dish.flavorProfile);
    }

    if (typeof Chart === 'undefined') return;
    const canvas = document.getElementById('flavorRadarCanvas');
    if (!canvas) return;
    const dark = document.documentElement.classList.contains('dark');
    const gridColor = dark ? 'rgba(201, 168, 108, 0.18)' : 'rgba(30, 35, 31, 0.14)';
    const labelColor = dark ? '#D6D1C7' : '#2E342F';
    const fp = dish.flavorProfile;
    const vals = [fp.pedas, fp.gurih, fp.asam, fp.manis, fp.rempah];

    if (radarChart) {
      radarChart.data.datasets[0].label = dish.name;
      radarChart.data.datasets[0].data = vals;
      radarChart.options.scales.r.grid.color = gridColor;
      radarChart.options.scales.r.angleLines.color = gridColor;
      radarChart.options.scales.r.pointLabels.color = labelColor;
      radarChart.update();
      return;
    }

    radarChart = new Chart(canvas.getContext('2d'), {
      type: 'radar',
      data: {
        labels: window.FLAVOR_LABELS || ['Pedas', 'Gurih', 'Asam Segar', 'Manis Legit', 'Aroma Rempah'],
        datasets: [{
          label: dish.name,
          data: vals,
          backgroundColor: 'rgba(201, 168, 108, 0.22)',
          borderColor: '#C9A86C',
          borderWidth: 2,
          pointBackgroundColor: '#F4EFE4',
          pointBorderColor: '#C9A86C',
          pointRadius: 4,
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${ctx.raw}/100` } }
        },
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: { display: false, stepSize: 25 },
            grid: { color: gridColor },
            angleLines: { color: gridColor },
            pointLabels: {
              color: labelColor,
              font: { family: 'Plus Jakarta Sans', size: 11, weight: '500' }
            }
          }
        }
      }
    });
  }

  /* ---- 3. Interactive Taste Quiz (All 15 Dishes) ---- */
  function renderQuiz() {
    document.querySelectorAll('.quiz-opt').forEach(btn => {
      const grp = btn.getAttribute('data-qgroup');
      const val = btn.getAttribute('data-qval');
      const active = state.quiz[grp] === val;
      btn.className = active
        ? 'quiz-opt px-3.5 py-2 border transition-colors bg-stone-900 text-stone-50 border-stone-900 dark:bg-[#F4EFE4] dark:text-botanic-950 dark:border-[#F4EFE4] font-semibold'
        : 'quiz-opt px-3.5 py-2 border transition-colors border-stone-400/45 dark:border-[#343F37] text-stone-700 dark:text-stone-300 hover:border-brass-400';
    });

    let best = dishes[0];
    let bestScore = -1;
    dishes.forEach(d => {
      let score = 0;
      if (d.group === state.quiz.type) score += 45;
      if (d.quizTags.includes(state.quiz.taste)) score += 35;
      if (d.quizTags.includes(state.quiz.context)) score += 20;
      if (score > bestScore) { bestScore = score; best = d; }
    });
    const pct = Math.min(98, Math.max(74, bestScore));
    state.latestQuizDish = best;

    document.getElementById('quizMatchPct').textContent = `${pct}% Cocok`;
    document.getElementById('quizImg').src = best.image;
    document.getElementById('quizImg').alt = best.name;
    document.getElementById('quizTitle').textContent = best.name;
    document.getElementById('quizMeta').textContent = `${best.priceDisplay} · ${best.tasteNotes}`;
  }

  /* ---- 4. Editorial 15-Dish Catalog with Subtle 3D Hover Tilt ---- */
  function bindTilt3D(container) {
    container.querySelectorAll('.tilt-3d').forEach(el => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(800px) rotateY(${nx * 10}deg) rotateX(${-ny * 8}deg) translateZ(6px)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = 'perspective(800px) rotateY(0deg) rotateX(0deg) translateZ(0px)';
      });
    });
  }

  function renderCatalogRows() {
    const container = document.getElementById('catalogRows');
    const emptyEl = document.getElementById('foodEmpty');
    const countEl = document.getElementById('catalogCountLabel');
    const q = state.searchQuery.trim().toLowerCase();

    const filtered = dishes.filter(item => {
      if (state.activeFilter === 'favorit' && !state.favorites.has(item.id)) return false;
      if (state.activeFilter !== 'all' && state.activeFilter !== 'favorit' && item.group !== state.activeFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q) ||
        item.shortDesc.toLowerCase().includes(q) ||
        item.spots.some(s => s.toLowerCase().includes(q))
      );
    });

    if (countEl) countEl.textContent = `Menampilkan ${filtered.length} dari ${dishes.length} kuliner khas Lampung`;

    if (filtered.length === 0) {
      container.innerHTML = '';
      emptyEl.classList.remove('hidden');
      return;
    }
    emptyEl.classList.add('hidden');

    container.innerHTML = filtered.map(item => {
      const isFav = state.favorites.has(item.id);
      return `
        <article class="py-7 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-center">
          <div class="md:col-span-4">
            <div class="tilt-3d relative aspect-[16/10] w-full overflow-hidden bg-botanic-900 border border-stone-400/25 dark:border-[#2A332C]">
              <img src="${item.image}" alt="${item.name}" loading="lazy" class="smooth-img w-full h-full object-cover hover:scale-[1.04]" />
              <span class="absolute top-2.5 left-2.5 px-2 py-0.5 bg-[#151A16]/80 text-[10px] tracking-[0.14em] uppercase text-brass-300 border border-brass-400/30">${item.num}</span>
            </div>
          </div>

          <div class="md:col-span-5 space-y-2">
            <p class="text-[11px] uppercase tracking-[0.16em] text-brass-500 dark:text-brass-400 font-medium">${item.categoryLabel} · ${item.region}</p>
            <h3 class="font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-[#F5F0E6]">${item.name}</h3>
            <p class="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">${item.shortDesc}</p>
            <p class="text-xs text-stone-500 dark:text-stone-400 pt-1">${item.tasteNotes} · ${item.shelfLife}</p>
          </div>

          <div class="md:col-span-3 flex flex-col md:items-end justify-between gap-4">
            <div class="md:text-right">
              <p class="text-[11px] uppercase tracking-wider text-stone-500">Kisaran Harga</p>
              <p class="text-sm sm:text-base font-semibold text-stone-900 dark:text-[#F5F0E6] mt-0.5">${item.priceDisplay}</p>
            </div>

            <div class="flex flex-wrap md:justify-end items-center gap-3 text-xs">
              <button type="button" data-detail-id="${item.id}"
                class="detail-card-btn underline underline-offset-4 decoration-brass-400 font-semibold text-stone-900 dark:text-[#F4EFE4] hover:text-brass-500 dark:hover:text-brass-300 transition-colors">
                Detail &amp; Lokasi
              </button>
              <button type="button" data-quick-add="${item.id}"
                class="quick-add-btn px-3 py-1.5 border border-stone-400/50 dark:border-[#343F37] text-stone-800 dark:text-stone-200 hover:border-brass-400 transition-colors">
                + Daftar
              </button>
              <button type="button" data-fav-id="${item.id}" aria-label="Simpan ${item.name}"
                class="fav-card-btn p-1.5 transition-colors ${isFav ? 'text-brass-500 dark:text-brass-300' : 'text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'}">
                <i data-lucide="bookmark" class="w-4 h-4 ${isFav ? 'fill-current' : ''}"></i>
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    bindTilt3D(container);
    if (window.KulinerAI) {
      window.KulinerAI.initWidget({
        openDetail: (id) => openFoodModal(id),
        addToCart: (id, qty) => {
          state.cartQty[id] = (state.cartQty[id] || 0) + (qty || 1);
          renderPlannerItems();
          showToast('Ditambahkan ke rencana belanja');
        },
        applyPack: (items) => {
          items.forEach(it => {
            state.cartQty[it.id] = (state.cartQty[it.id] || 0) + (it.qty || 1);
          });
          renderPlannerItems();
          showToast('Paket rekomendasi AI masuk ke rencana belanja');
          const sec = document.getElementById('rencana');
          if (sec) sec.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }
    if (window.lucide) window.lucide.createIcons();
  }

  /* ---- 5. Modal ---- */
  function updateModalFavUI(id) {
    const txt = document.getElementById('modalFavText');
    if (txt) txt.textContent = state.favorites.has(id) ? 'Tersimpan ✓' : 'Simpan';
  }

  function openFoodModal(id) {
    const item = dishes.find(x => x.id === id);
    const modal = document.getElementById('foodModal');
    if (!item || !modal) return;
    state.activeModalId = id;
    document.getElementById('modalImg').src = item.image;
    document.getElementById('modalImg').alt = item.name;
    document.getElementById('modalCategory').textContent = `${item.num} · ${item.categoryLabel} · ${item.region}`;
    document.getElementById('modalTitle').textContent = item.name;
    document.getElementById('modalDesc').textContent = item.fullDesc;
    document.getElementById('modalPrice').textContent = item.priceDisplay;
    document.getElementById('modalShelf').textContent = item.shelfLife;
    document.getElementById('modalMapsLink').href = item.mapsUrl;
    document.getElementById('modalSpots').innerHTML = item.spots
      .map(s => `<li class="flex items-start gap-2"><span class="text-brass-400">—</span><span>${s}</span></li>`)
      .join('');
    updateModalFavUI(id);
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
    if (window.lucide) window.lucide.createIcons();
  }

  function closeFoodModal() {
    const modal = document.getElementById('foodModal');
    if (!modal) return;
    state.activeModalId = null;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
  }

  /* ---- 6. Shopping & Split-Bill Ledger (All 15 Items) ---- */
  function renderPlannerItems() {
    const wrap = document.getElementById('plannerItems');
    if (!wrap) return;
    wrap.innerHTML = dishes.map(item => {
      const qty = state.cartQty[item.id] || 0;
      return `
        <div class="py-3.5 flex items-center justify-between gap-4">
          <div class="min-w-0">
            <p class="text-sm font-medium text-stone-900 dark:text-[#F5F0E6] truncate">
              <span class="text-[11px] text-brass-500 dark:text-brass-400 mr-1.5">${item.num}</span>${item.name}
            </p>
            <p class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">±${formatRp(item.unitPrice)} / ${item.unitLabel}</p>
          </div>
          <div class="inline-flex items-center border border-stone-400/45 dark:border-[#343F37] shrink-0">
            <button type="button" data-qty-minus="${item.id}" aria-label="Kurangi ${item.name}"
              class="w-8 h-8 text-stone-700 dark:text-stone-200 hover:bg-stone-300/50 dark:hover:bg-[#242C26]">−</button>
            <span class="w-8 text-center text-xs font-semibold tabular-nums text-stone-900 dark:text-stone-100">${qty}</span>
            <button type="button" data-qty-plus="${item.id}" aria-label="Tambah ${item.name}"
              class="w-8 h-8 bg-stone-900 dark:bg-[#F4EFE4] text-stone-50 dark:text-botanic-950 hover:opacity-90">+</button>
          </div>
        </div>
      `;
    }).join('');
    updatePlannerSummary();
  }

  function updatePlannerSummary() {
    const breakdownEl = document.getElementById('plannerBreakdown');
    const countEl = document.getElementById('plannerCountLabel');
    const totalEl = document.getElementById('plannerTotal');
    const perPersonEl = document.getElementById('plannerPerPerson');
    const people = Math.max(1, Number(document.getElementById('splitPeople').value) || 1);

    let totalItems = 0;
    let grandTotal = 0;
    const lines = [];

    dishes.forEach(item => {
      const q = state.cartQty[item.id] || 0;
      if (q > 0) {
        const sub = q * item.unitPrice;
        totalItems += q;
        grandTotal += sub;
        lines.push({ name: item.name, qty: q, unit: item.unitLabel, sub });
      }
    });

    countEl.textContent = `${totalItems} item dipilih`;
    totalEl.textContent = formatRp(grandTotal);
    perPersonEl.textContent = `${formatRp(grandTotal / people)} / orang`;

    if (lines.length === 0) {
      breakdownEl.innerHTML = `<p class="text-xs text-stone-500 dark:text-stone-400">Tambahkan item lewat tombol + di sebelah kiri untuk melihat rincian.</p>`;
      state.latestSummaryText = '';
    } else {
      breakdownEl.innerHTML = lines.map(l => `
        <div class="flex items-center justify-between gap-2 text-xs sm:text-sm">
          <span class="truncate">${l.name} <span class="text-stone-400">(${l.qty} ${l.unit})</span></span>
          <span class="font-medium tabular-nums text-stone-900 dark:text-[#F5F0E6] shrink-0">${formatRp(l.sub)}</span>
        </div>
      `).join('');

      state.latestSummaryText =
        'Rencana Belanja Kuliner Lampung:\n' +
        lines.map(l => `- ${l.name} (${l.qty} ${l.unit}): ${formatRp(l.sub)}`).join('\n') +
        `\nEstimasi Total: ${formatRp(grandTotal)} (${formatRp(grandTotal / people)}/orang untuk ${people} orang)`;
    }
  }


  /* ---- Pure-JS Valid PDF 1.4 Generator (Works in Canvas, VS Code & GitHub Pages) ---- */
  function escapePdfText(str) {
    return String(str || '')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  function buildShoppingPlanPdf(lines, grandTotal, people) {
    const ops = [];
    const W = 595, H = 842; // A4 portrait

    // Deep botanical header banner
    ops.push('0.082 0.102 0.086 rg');
    ops.push(`0 ${H - 110} ${W} 110 re f`);

    // Brass accent line
    ops.push('0.788 0.659 0.424 rg');
    ops.push(`0 ${H - 114} ${W} 4 re f`);

    // Miniature Golden Siger Lampung Crest in PDF Header
    ops.push('0.788 0.659 0.424 RG 1.2 w 0.788 0.659 0.424 rg');
    ops.push('48 796 m 53 807 l 58 802 l 62 811 l 66 804 l 70 814 l 73 807 l 76 818 l 79 807 l 82 814 l 86 804 l 90 811 l 94 802 l 99 807 l 104 796 l 76 798 l h f');

    // Header text
    ops.push('BT /F2 22 Tf 0.957 0.937 0.894 rg 118 798 Td (KULINER LAMPUNG) Tj ET');
    ops.push('BT /F1 10 Tf 0.788 0.659 0.424 rg 118 780 Td (RENCANA BELANJA & ESTIMASI PATUNGAN) Tj ET');

    let nowStr = new Date().toLocaleString('id-ID');
    try {
      nowStr = new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(new Date()) + ' WIB';
    } catch (e) {}
    ops.push(`BT /F1 9 Tf 0.82 0.80 0.76 rg 390 776 Td (${escapePdfText(nowStr)}) Tj ET`);

    // Table header
    let y = 690;
    ops.push('0.94 0.93 0.90 rg');
    ops.push(`48 ${y - 8} 499 26 re f`);
    ops.push('BT /F2 10 Tf 0.12 0.14 0.12 rg 58 ' + y + ' Td (No) Tj ET');
    ops.push('BT /F2 10 Tf 0.12 0.14 0.12 rg 86 ' + y + ' Td (Nama Kuliner / Oleh-Oleh) Tj ET');
    ops.push('BT /F2 10 Tf 0.12 0.14 0.12 rg 330 ' + y + ' Td (Jumlah) Tj ET');
    ops.push('BT /F2 10 Tf 0.12 0.14 0.12 rg 435 ' + y + ' Td (Subtotal) Tj ET');

    // Rows
    y -= 28;
    lines.forEach((l, idx) => {
      if (y < 140) return;
      ops.push('0.85 0.84 0.81 RG 0.5 w');
      ops.push(`48 ${y - 8} m 547 ${y - 8} l S`);
      ops.push(`BT /F1 10 Tf 0.25 0.25 0.25 rg 58 ${y} Td (${idx + 1}.) Tj ET`);
      ops.push(`BT /F1 10 Tf 0.12 0.14 0.12 rg 86 ${y} Td (${escapePdfText(l.name)}) Tj ET`);
      ops.push(`BT /F1 10 Tf 0.30 0.30 0.30 rg 330 ${y} Td (${escapePdfText(l.qty + ' ' + l.unit)}) Tj ET`);
      ops.push(`BT /F2 10 Tf 0.12 0.14 0.12 rg 435 ${y} Td (${escapePdfText(formatRp(l.sub))}) Tj ET`);
      y -= 26;
    });

    // Summary box
    const boxTop = Math.max(120, y - 16);
    ops.push('0.96 0.95 0.92 rg');
    ops.push(`48 ${boxTop - 72} 499 72 re f`);
    ops.push('0.788 0.659 0.424 RG 1 w');
    ops.push(`48 ${boxTop - 72} 499 72 re S`);

    ops.push(`BT /F2 11 Tf 0.12 0.14 0.12 rg 64 ${boxTop - 28} Td (ESTIMASI TOTAL BELANJA) Tj ET`);
    ops.push(`BT /F2 14 Tf 0.082 0.102 0.086 rg 415 ${boxTop - 28} Td (${escapePdfText(formatRp(grandTotal))}) Tj ET`);

    const perPerson = formatRp(grandTotal / Math.max(1, people));
    ops.push(`BT /F1 10 Tf 0.35 0.35 0.35 rg 64 ${boxTop - 52} Td (Patungan untuk ${people} orang) Tj ET`);
    ops.push(`BT /F2 11 Tf 0.61 0.47 0.23 rg 415 ${boxTop - 52} Td (${escapePdfText(perPerson + ' / org')}) Tj ET`);

    // Footer
    ops.push('BT /F1 8 Tf 0.48 0.48 0.48 rg 48 42 Td (Disusun melalui Website Kuliner Lampung 3D - Eric Prasetiyo) Tj ET');

    const stream = ops.join('\n') + '\n';
    const objs = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
      '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
      `6 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}endstream\nendobj\n`
    ];

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objs.forEach(o => {
      offsets.push(pdf.length);
      pdf += o;
    });
    const xrefPos = pdf.length;
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
      pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
    return new Blob([pdf], { type: 'application/pdf' });
  }

  function downloadPlannerPdf() {
    const people = Math.max(1, Number(document.getElementById('splitPeople').value) || 1);
    const lines = [];
    let grandTotal = 0;
    dishes.forEach(item => {
      const q = state.cartQty[item.id] || 0;
      if (q > 0) {
        const sub = q * item.unitPrice;
        grandTotal += sub;
        lines.push({ name: item.name, qty: q, unit: item.unitLabel, sub });
      }
    });
    if (lines.length === 0) {
      showToast('Tambahkan minimal 1 item dulu sebelum unduh PDF');
      return;
    }
    try {
      const blob = buildShoppingPlanPdf(lines, grandTotal, people);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'rencana-belanja-kuliner-lampung.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast('File PDF daftar belanja berhasil diunduh');
    } catch (e) {
      window.print();
    }
  }

  function copyPlannerSummary() {
    if (!state.latestSummaryText) {
      showToast('Pilih minimal 1 item dulu');
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(state.latestSummaryText)
        .then(() => showToast('Daftar belanja disalin'))
        .catch(() => fallbackCopy(state.latestSummaryText));
    } else {
      fallbackCopy(state.latestSummaryText);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast('Daftar belanja disalin'); } catch (e) {}
    document.body.removeChild(ta);
  }

  function startLiveClock() {
    const el = document.getElementById('liveClock');
    if (!el) return;
    const tick = () => {
      try {
        el.textContent = new Intl.DateTimeFormat('id-ID', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        }).format(new Date()).replace(/\./g, ':');
      } catch (e) {
        const d = new Date();
        const pad = n => String(n).padStart(2, '0');
        el.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
      }
    };
    tick();
    setInterval(tick, 1000);
  }

  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark');
    try { localStorage.setItem('kuliner_lampung_theme_v3', isDark ? 'dark' : 'light'); } catch (e) {}
    renderFlavorRadar();
    showToast(isDark ? 'Mode Gelap aktif' : 'Mode Terang aktif');
  }

  function updateFilterStyles() {
    document.querySelectorAll('.food-filter').forEach(btn => {
      const active = btn.getAttribute('data-filter') === state.activeFilter;
      btn.className = active
        ? 'food-filter pb-1 border-b-2 border-brass-400 text-stone-900 dark:text-[#F5F0E6] font-semibold transition-colors'
        : 'food-filter pb-1 border-b-2 border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 transition-colors';
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadStorage();
    updateFavBadge();

    // Init Three.js WebGL 3D scenes
    if (window.Kuliner3D) {
      window.Kuliner3D.initHeroScene('hero3dCanvas');
      window.Kuliner3D.initFlavorCrystal('crystal3dCanvas');
    }

    buildStage3DCards();
    setStage(0);
    renderFlavorRadar();
    setFlavorViewMode('3d');
    renderQuiz();
    renderCatalogRows();
    renderPlannerItems();
    startLiveClock();
    if (window.lucide) window.lucide.createIcons();

    const yearEl = document.getElementById('currentYear');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    window.addEventListener('resize', updateStage3DPositions);

    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    mobileBtn.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
    document.querySelectorAll('.mobile-nav-link').forEach(l => l.addEventListener('click', () => mobileMenu.classList.add('hidden')));

    // 3D Stage Controls
    document.getElementById('stagePrevBtn').addEventListener('click', () => stepStage(-1));
    document.getElementById('stageNextBtn').addEventListener('click', () => stepStage(1));
    document.getElementById('stageStrip').addEventListener('click', (e) => {
      const btn = e.target.closest('.stage-strip-btn');
      if (btn) setStage(Number(btn.getAttribute('data-stage-idx')));
    });

    // Flavor Lab 3D / 2D Controls
    const v3d = document.getElementById('view3dBtn');
    if (v3d) v3d.addEventListener('click', () => setFlavorViewMode('3d'));
    const v2d = document.getElementById('view2dBtn');
    if (v2d) v2d.addEventListener('click', () => setFlavorViewMode('2d'));
    const spinBtn = document.getElementById('crystalSpinBtn');
    if (spinBtn) spinBtn.addEventListener('click', (e) => {
      if (!window.Kuliner3D) return;
      const spinning = window.Kuliner3D.toggleCrystalSpin();
      e.currentTarget.textContent = spinning ? 'Putar: Aktif' : 'Putar: Jeda';
    });
    const resetCBtn = document.getElementById('crystalResetBtn');
    if (resetCBtn) resetCBtn.addEventListener('click', () => {
      if (window.Kuliner3D) window.Kuliner3D.resetCrystalView();
    });
    document.getElementById('flavorTabs').addEventListener('click', (e) => {
      const tab = e.target.closest('.flavor-tab');
      if (tab) {
        state.selectedFlavorIdx = Number(tab.getAttribute('data-flavor-idx'));
        renderFlavorRadar();
      }
    });

    // Quiz Controls
    document.querySelectorAll('.quiz-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        state.quiz[btn.getAttribute('data-qgroup')] = btn.getAttribute('data-qval');
        renderQuiz();
      });
    });
    document.getElementById('quizDetailBtn').addEventListener('click', () => {
      if (state.latestQuizDish) openFoodModal(state.latestQuizDish.id);
    });
    document.getElementById('quizAddBtn').addEventListener('click', () => {
      if (!state.latestQuizDish) return;
      const id = state.latestQuizDish.id;
      state.cartQty[id] = (state.cartQty[id] || 0) + 1;
      renderPlannerItems();
      showToast('Ditambahkan ke rencana belanja');
    });

    // Catalog Controls
    document.querySelectorAll('.food-filter').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeFilter = btn.getAttribute('data-filter');
        updateFilterStyles();
        renderCatalogRows();
      });
    });
    document.getElementById('foodSearch').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderCatalogRows();
    });
    document.getElementById('resetFilterBtn').addEventListener('click', () => {
      state.activeFilter = 'all';
      state.searchQuery = '';
      document.getElementById('foodSearch').value = '';
      updateFilterStyles();
      renderCatalogRows();
    });

    document.getElementById('catalogRows').addEventListener('click', (e) => {
      const favBtn = e.target.closest('.fav-card-btn');
      if (favBtn) { toggleFavorite(favBtn.getAttribute('data-fav-id')); return; }
      const detailBtn = e.target.closest('.detail-card-btn');
      if (detailBtn) { openFoodModal(detailBtn.getAttribute('data-detail-id')); return; }
      const addBtn = e.target.closest('.quick-add-btn');
      if (addBtn) {
        const id = addBtn.getAttribute('data-quick-add');
        state.cartQty[id] = (state.cartQty[id] || 0) + 1;
        renderPlannerItems();
        showToast('Ditambahkan ke rencana belanja');
      }
    });

    // Planner Controls
    document.getElementById('plannerItems').addEventListener('click', (e) => {
      const minus = e.target.closest('[data-qty-minus]');
      if (minus) {
        const id = minus.getAttribute('data-qty-minus');
        state.cartQty[id] = Math.max(0, (state.cartQty[id] || 0) - 1);
        renderPlannerItems();
        return;
      }
      const plus = e.target.closest('[data-qty-plus]');
      if (plus) {
        const id = plus.getAttribute('data-qty-plus');
        state.cartQty[id] = (state.cartQty[id] || 0) + 1;
        renderPlannerItems();
      }
    });

    document.getElementById('resetCartBtn').addEventListener('click', () => {
      state.cartQty = {};
      renderPlannerItems();
      showToast('Daftar belanja dikosongkan');
    });
    document.getElementById('splitMinus').addEventListener('click', () => {
      const inp = document.getElementById('splitPeople');
      inp.value = Math.max(1, (Number(inp.value) || 1) - 1);
      updatePlannerSummary();
    });
    document.getElementById('splitPlus').addEventListener('click', () => {
      const inp = document.getElementById('splitPeople');
      inp.value = Math.min(50, (Number(inp.value) || 1) + 1);
      updatePlannerSummary();
    });
    document.getElementById('splitPeople').addEventListener('input', updatePlannerSummary);
    document.getElementById('copyPlannerBtn').addEventListener('click', copyPlannerSummary);
    document.getElementById('printPlanBtn').addEventListener('click', downloadPlannerPdf);

    // Modal & Keyboard
    document.getElementById('closeModalBtn').addEventListener('click', closeFoodModal);
    document.getElementById('foodModal').addEventListener('click', (e) => {
      if (e.target.id === 'foodModal') closeFoodModal();
    });
    document.getElementById('modalFavBtn').addEventListener('click', () => {
      if (state.activeModalId) toggleFavorite(state.activeModalId);
    });
    document.getElementById('modalAddCartBtn').addEventListener('click', () => {
      if (!state.activeModalId) return;
      state.cartQty[state.activeModalId] = (state.cartQty[state.activeModalId] || 0) + 1;
      renderPlannerItems();
      closeFoodModal();
      showToast('Ditambahkan ke rencana belanja');
      const target = document.getElementById('rencana');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeFoodModal();
      if (state.activeModalId) return;
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') stepStage(1);
      if (e.key === 'ArrowLeft') stepStage(-1);
    });
  });
})();
