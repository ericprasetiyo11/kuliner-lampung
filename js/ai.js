/* ==========================================================================
   Kuliner Lampung — Smart Culinary AI Concierge (js/ai.js)
   Client-side Indonesian NLP + 5-Axis Flavor Vector Scoring + Budget Planner
   Works 100% offline in Canvas, VS Code, and GitHub Pages (zero API key needed)
   ========================================================================== */

window.KulinerAI = (function () {
  const dishes = window.KULINER_DATA || [];

  function formatRp(n) {
    return 'Rp' + Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function parseBudget(text) {
    const q = text.toLowerCase().replace(/\./g, '').replace(/,/g, '');
    const mRb = q.match(/(\d+)\s*(rb|ribu|k)\b/);
    if (mRb) return parseInt(mRb[1], 10) * 1000;
    const mJt = q.match(/(\d+)\s*(jt|juta)\b/);
    if (mJt) return parseInt(mJt[1], 10) * 1000000;
    const mRp = q.match(/rp\s*(\d{4,7})/);
    if (mRp) return parseInt(mRp[1], 10);
    return null;
  }

  function parsePeople(text) {
    const m = text.toLowerCase().match(/(\d+)\s*(orang|org|teman|temen|keluarga)/);
    return m ? Math.max(1, Math.min(30, parseInt(m[1], 10))) : null;
  }

  function findMentionedDishes(q) {
    const hits = [];
    const aliases = {
      'seruit': ['seruit', 'nyeruit', 'ikan bakar'],
      'pindang-patin': ['pindang', 'patin', 'kuah kuning'],
      'gulai-taboh': ['taboh', 'gulai taboh', 'tapa semalam', 'ikan asap'],
      'tempoyak': ['tempoyak', 'durian', 'duren'],
      'sate-tuhuk': ['tuhuk', 'sate', 'marlin', 'krui', 'pesisir barat'],
      'gabing': ['gabing', 'batang kelapa', 'umbut'],
      'umbu': ['umbu', 'rotan'],
      'sekubal': ['sekubal', 'segubal', 'ketan santan', 'lebaran'],
      'geguduh': ['geguduh', 'pisang goreng'],
      'engkak-ketan': ['engkak', 'belendu'],
      'lapis-legit': ['lapis legit', 'legit', 'kuning telur'],
      'pie-pisang': ['pie pisang', 'pie', 'yussy'],
      'kemplang': ['kemplang', 'kerupuk ikan', 'panggang'],
      'keripik-pisang': ['keripik', 'kripik', 'gang pu'],
      'kopi-robusta': ['kopi', 'robusta', 'ngopi', 'liwa']
    };
    dishes.forEach(d => {
      const list = aliases[d.id] || [d.name.toLowerCase()];
      if (list.some(k => q.includes(k)) || q.includes(d.name.toLowerCase())) {
        hits.push(d);
      }
    });
    return hits;
  }

  function buildBudgetPackage(budget, people) {
    const target = Math.max(30000, budget);
    const pool = [...dishes].sort((a, b) => a.unitPrice - b.unitPrice);
    // Pick balanced mix: 1-2 main dishes + 1-2 oleh-oleh/snacks within budget
    const chosen = [];
    let spent = 0;

    const preferredOrder = ['seruit', 'pindang-patin', 'keripik-pisang', 'kemplang', 'kopi-robusta', 'pie-pisang', 'geguduh', 'sekubal', 'engkak-ketan'];
    preferredOrder.forEach(id => {
      const item = dishes.find(d => d.id === id);
      if (item && spent + item.unitPrice <= target && chosen.length < 4) {
        chosen.push({ dish: item, qty: 1 });
        spent += item.unitPrice;
      }
    });
    if (chosen.length === 0 && pool[0]) {
      chosen.push({ dish: pool[0], qty: 1 });
      spent = pool[0].unitPrice;
    }

    const lines = chosen.map(c => `• **${c.dish.name}** (${c.qty} ${c.dish.unitLabel}) — ±${formatRp(c.dish.unitPrice)}`);
    const perOrg = people ? `\nJika patungan **${people} orang**, sekitar **${formatRp(spent / people)} / orang**.` : '';
    return {
      text: `Saya susunkan paket kuliner Lampung dengan anggaran **${formatRp(target)}**:\n\n${lines.join('\n')}\n\nEstimasi total: **${formatRp(spent)}** (sisa ±${formatRp(Math.max(0, target - spent))}).${perOrg}`,
      cards: chosen.map(c => c.dish),
      applyCart: chosen.map(c => ({ id: c.dish.id, qty: c.qty }))
    };
  }

  function generateReply(rawInput) {
    const q = (rawInput || '').trim().toLowerCase();
    if (!q) return { text: 'Silakan tulis pertanyaan tentang kuliner khas Lampung, misalnya rekomendasi pedas, oleh-oleh tahan lama, atau paket anggaran.', cards: [] };

    const mentioned = findMentionedDishes(q);
    const budget = parseBudget(q);
    const people = parsePeople(q);

    // 1. Comparison between 2 dishes
    if ((q.includes('beda') || q.includes('banding') || q.includes('vs') || q.includes('pilih mana')) && mentioned.length >= 2) {
      const [a, b] = mentioned;
      return {
        text: `Perbandingan **${a.name}** vs **${b.name}**:\n\n• **${a.name}**: ${a.shortDesc} Kisaran **${a.priceDisplay}**, daya tahan: *${a.shelfLife}*.\n• **${b.name}**: ${b.shortDesc} Kisaran **${b.priceDisplay}**, daya tahan: *${b.shelfLife}*.\n\nKalau suka rasa *${a.tasteNotes.toLowerCase()}*, pilih **${a.shortTitle}**; kalau condong ke *${b.tasteNotes.toLowerCase()}*, pilih **${b.shortTitle}**.`,
        cards: [a, b]
      };
    }

    // 2. Budget / Paket planner intent
    if (budget || q.includes('paket') || q.includes('budget') || q.includes('anggaran') || q.includes('patungan')) {
      return buildBudgetPackage(budget || 150000, people);
    }

    // 3. Shelf-life / Oleh-oleh ke luar kota
    if (q.includes('oleh') || q.includes('tahan lama') || q.includes('luar kota') || q.includes('bawa pulang') || q.includes('jakarta') || q.includes('hadiah')) {
      const picks = ['keripik-pisang', 'kopi-robusta', 'engkak-ketan', 'kemplang']
        .map(id => dishes.find(d => d.id === id)).filter(Boolean);
      return {
        text: `Untuk oleh-oleh yang aman dibawa perjalanan jauh ke luar kota, ini 4 pilihan paling awet:\n\n• **Kopi Robusta Lampung** — tahan hingga 1 tahun (kedap udara)\n• **Keripik Pisang Gang PU** — tahan 3–6 bulan\n• **Kemplang Panggang** — tahan 1–2 bulan\n• **Engkak Ketan Vakum** — tahan 10–12 hari di perjalanan`,
        cards: picks
      };
    }

    // 4. Specific dish info / location / price
    if (mentioned.length >= 1) {
      const d = mentioned[0];
      const spotsText = d.spots.map(s => `• ${s}`).join('\n');
      return {
        text: `**${d.name}** (${d.region})\n${d.fullDesc}\n\n**Kisaran Harga:** ${d.priceDisplay}\n**Karakter Rasa:** ${d.tasteNotes}\n**Daya Tahan:** ${d.shelfLife}\n\n**Tempat Populer:**\n${spotsText}`,
        cards: [d]
      };
    }

    // 5. Sensory / Flavor-vector matching (Pedas, Asam, Kuah, Manis, Gurih, Kopi/Rempah)
    const weights = { pedas: 0, gurih: 0, asam: 0, manis: 0, rempah: 0 };
    let matchedFlavor = false;
    if (q.includes('pedas') || q.includes('pedes') || q.includes('sambal') || q.includes('cabe')) { weights.pedas += 1.4; matchedFlavor = true; }
    if (q.includes('asam') || q.includes('segar') || q.includes('seger') || q.includes('kuah')) { weights.asam += 1.3; matchedFlavor = true; }
    if (q.includes('manis') || q.includes('legit') || q.includes('kue') || q.includes('cemilan') || q.includes('camilan') || q.includes('pisang')) { weights.manis += 1.4; matchedFlavor = true; }
    if (q.includes('gurih') || q.includes('santan') || q.includes('ikan')) { weights.gurih += 1.2; matchedFlavor = true; }
    if (q.includes('rempah') || q.includes('aroma') || q.includes('pahit') || q.includes('adat') || q.includes('tradisional')) { weights.rempah += 1.3; matchedFlavor = true; }

    if (matchedFlavor) {
      const ranked = dishes.map(d => {
        const fp = d.flavorProfile;
        const score = fp.pedas * weights.pedas + fp.gurih * weights.gurih + fp.asam * weights.asam + fp.manis * weights.manis + fp.rempah * weights.rempah;
        return { dish: d, score };
      }).sort((a, b) => b.score - a.score).slice(0, 3);

      const list = ranked.map((r, i) => `${i + 1}. **${r.dish.name}** — ${r.dish.tasteNotes} (${r.dish.priceDisplay})`).join('\n');
      return {
        text: `Berdasarkan profil cita rasa yang kamu cari, ini 3 rekomendasi paling cocok dari 15 kuliner khas Lampung:\n\n${list}`,
        cards: ranked.map(r => r.dish)
      };
    }

    // 6. Greeting / General help
    if (q.includes('halo') || q.includes('hai') || q.includes('hi') || q.includes('siapa')) {
      return {
        text: `Halo! Saya **Asisten AI Kuliner Lampung**. Kamu bisa tanya rekomendasi berdasarkan rasa (pedas/manis/berkuah), lokasi tempat makan populer, perbandingan dua sajian, atau minta saya menyusun paket belanja sesuai budget (misalnya *"paket 150rb untuk 3 orang"*).`,
        cards: dishes.slice(0, 2)
      };
    }

    // 7. Fallback smart overview
    const top3 = [dishes[0], dishes[1], dishes[13]].filter(Boolean);
    return {
      text: `Di ensiklopedia ini ada **15 kuliner khas Lampung** mulai dari hidangan utama (Seruit, Pindang Patin, Gulai Taboh, Sate Tuhuk), sajian tradisional (Gabing, Umbu, Sekubal, Geguduh), hingga oleh-oleh (Engkak Ketan, Lapis Legit, Pie Pisang, Kemplang, Keripik Gang PU, Kopi Robusta).\n\nCoba ketik kebutuhanmu, misalnya *"makanan berkuah segar"* atau *"paket oleh-oleh 150rb"*.`,
      cards: top3
    };
  }

  function renderMarkdownLite(str) {
    return str
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong class="text-stone-900 dark:text-[#F5F0E6] font-semibold">$1</strong>')
      .replace(/\*(.+?)\*/g, '<em class="italic">$1</em>')
      .replace(/\n/g, '<br>');
  }

  function initWidget(callbacks) {
    const toggleBtn = document.getElementById('aiToggleBtn');
    const drawer = document.getElementById('aiDrawer');
    const closeBtn = document.getElementById('aiCloseBtn');
    const form = document.getElementById('aiForm');
    const input = document.getElementById('aiInput');
    const msgs = document.getElementById('aiMessages');
    if (!toggleBtn || !drawer || !form || !input || !msgs) return;

    function openDrawer() {
      drawer.classList.remove('hidden');
      drawer.classList.add('flex');
      setTimeout(() => input.focus(), 80);
    }

    function closeDrawer() {
      drawer.classList.add('hidden');
      drawer.classList.remove('flex');
    }

    toggleBtn.addEventListener('click', () => {
      if (drawer.classList.contains('hidden')) openDrawer();
      else closeDrawer();
    });
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

    function appendUserMsg(text) {
      const div = document.createElement('div');
      div.className = 'flex justify-end';
      div.innerHTML = `<div class="max-w-[85%] px-3.5 py-2.5 bg-brass-400/20 border border-brass-400/40 text-xs sm:text-[13px] text-stone-900 dark:text-[#F4EFE4] leading-relaxed">${renderMarkdownLite(text)}</div>`;
      msgs.appendChild(div);
      msgs.scrollTop = msgs.scrollHeight;
    }

    function appendBotReply(reply) {
      const wrap = document.createElement('div');
      wrap.className = 'space-y-2.5';

      let cardsHtml = '';
      if (reply.cards && reply.cards.length > 0) {
        cardsHtml = `<div class="grid grid-cols-1 gap-2 pt-1">` + reply.cards.map(d => `
          <div class="flex items-center justify-between gap-2.5 p-2 bg-[#131714]/60 border border-[#2D3730]">
            <div class="flex items-center gap-2.5 min-w-0">
              <img src="${d.image}" alt="${d.name}" class="w-11 h-8 object-cover shrink-0 border border-[#2A332C]" />
              <div class="min-w-0">
                <p class="text-xs font-semibold text-[#F4EFE4] truncate">${d.name}</p>
                <p class="text-[10px] text-stone-400 truncate">${d.priceDisplay}</p>
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" data-ai-detail="${d.id}" class="px-2 py-1 text-[10px] border border-brass-400/45 text-brass-300 hover:bg-brass-400/15 transition-colors">Detail</button>
              <button type="button" data-ai-add="${d.id}" class="px-2 py-1 text-[10px] bg-[#F4EFE4] text-botanic-950 font-semibold hover:bg-brass-200 transition-colors">+ Daftar</button>
            </div>
          </div>
        `).join('') + `</div>`;
      }

      let applyHtml = '';
      if (reply.applyCart && reply.applyCart.length > 0) {
        const payload = encodeURIComponent(JSON.stringify(reply.applyCart));
        applyHtml = `
          <button type="button" data-ai-apply-pack="${payload}"
            class="mt-1 w-full py-2 bg-brass-400/20 hover:bg-brass-400/30 border border-brass-400/50 text-[11px] font-semibold text-brass-200 transition-colors">
            Masukkan Semua Paket Ini ke Rencana Belanja
          </button>`;
      }

      wrap.innerHTML = `
        <div class="max-w-[94%] px-3.5 py-3 bg-[#1F2621] border border-[#2D3730] text-xs sm:text-[13px] text-stone-200 leading-relaxed space-y-2">
          <div>${renderMarkdownLite(reply.text)}</div>
          ${cardsHtml}
          ${applyHtml}
        </div>
      `;
      msgs.appendChild(wrap);
      msgs.scrollTop = msgs.scrollHeight;
    }

    function handleQuery(text) {
      const cleaned = text.trim();
      if (!cleaned) return;
      appendUserMsg(cleaned);
      input.value = '';

      // Brief natural thinking indicator
      const typing = document.createElement('div');
      typing.className = 'text-[11px] text-brass-300/80 italic px-1';
      typing.textContent = 'Menganalisis 15 kuliner Lampung...';
      msgs.appendChild(typing);
      msgs.scrollTop = msgs.scrollHeight;

      setTimeout(() => {
        typing.remove();
        const reply = generateReply(cleaned);
        appendBotReply(reply);
      }, 360);
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleQuery(input.value);
    });

    // Quick prompt chips
    document.querySelectorAll('.ai-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        handleQuery(chip.getAttribute('data-prompt') || chip.textContent);
      });
    });

    // Delegate actions inside AI messages
    msgs.addEventListener('click', (e) => {
      const det = e.target.closest('[data-ai-detail]');
      if (det && callbacks.openDetail) {
        callbacks.openDetail(det.getAttribute('data-ai-detail'));
        return;
      }
      const add = e.target.closest('[data-ai-add]');
      if (add && callbacks.addToCart) {
        callbacks.addToCart(add.getAttribute('data-ai-add'), 1);
        return;
      }
      const pack = e.target.closest('[data-ai-apply-pack]');
      if (pack && callbacks.applyPack) {
        try {
          const items = JSON.parse(decodeURIComponent(pack.getAttribute('data-ai-apply-pack')));
          callbacks.applyPack(items);
          closeDrawer();
        } catch (err) {}
      }
    });
  }

  return { initWidget, generateReply };
})();
