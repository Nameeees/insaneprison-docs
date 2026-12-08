// InsanePrison Docs — Interactive logic (Search, Enchant Table Filter, Config Tabs, Copy, EN/ES, Media loader)
(function () {
  const ENCHANTS = [
    { id: 'efficiency', name: 'Efficiency', cat: 'passive', type: 'Passive', desc: 'Applies dynamic Efficiency levels directly onto the Omni-Pickaxe.' },
    { id: 'haste', name: 'Haste', cat: 'passive', type: 'Passive', desc: 'Maintains Haste continuously while holding the Omni-Pickaxe.' },
    { id: 'speed', name: 'Speed', cat: 'passive', type: 'Passive', desc: 'Maintains movement Speed while holding the Omni-Pickaxe.' },
    { id: 'jump_boost', name: 'Jump Boost', cat: 'passive', type: 'Passive', desc: 'Maintains Jump Boost while holding the Omni-Pickaxe.' },
    { id: 'night_vision', name: 'Night Vision', cat: 'passive', type: 'Passive', desc: 'Maintains Night Vision while holding the Omni-Pickaxe.' },
    { id: 'saturation', name: 'Saturation', cat: 'passive', type: 'Passive', desc: 'Keeps hunger full automatically while holding the Omni-Pickaxe.' },
    { id: 'magnet', name: 'Magnet', cat: 'passive', type: 'Passive', desc: 'Auto-pickup for direct mining and AOE blasts with vanilla ground drops suppressed.' },

    { id: 'fortune', name: 'Fortune', cat: 'economy', type: 'Passive', desc: 'Scales mining payouts and AutoSell block quantities.' },
    { id: 'token_greed', name: 'Token Greed', cat: 'economy', type: 'Proc', desc: 'Awards bonus Token payouts on block break.' },
    { id: 'merchant', name: 'Merchant', cat: 'economy', type: 'Proc', desc: 'Awards bonus Money payouts scaled by active multipliers.' },
    { id: 'gem_finder', name: 'Gem Finder', cat: 'economy', type: 'Proc', desc: 'Awards rare Gems while mining.' },
    { id: 'xp_finder', name: 'XP Finder', cat: 'economy', type: 'Proc', desc: 'Awards bonus Omni-Pickaxe XP bursts.' },
    { id: 'key_finder', name: 'Key Finder', cat: 'economy', type: 'Proc', desc: 'Runs configurable crate-key reward commands.' },
    { id: 'charity', name: 'Charity', cat: 'economy', type: 'Proc', desc: 'Distributes a Token bonus to all online players.' },

    { id: 'explosive', name: 'Explosive', cat: 'destructive', type: '3D AOE', desc: 'Configurable NxN cube blast (default 3x3x3) bounded by WorldGuard and Bedrock walls.' },
    { id: 'jackhammer', name: 'Jackhammer', cat: 'destructive', type: '3D AOE', desc: '2D flood-fill excavation clearing the entire delimited mine layer.' },
    { id: 'laser', name: 'Plasma Laser', cat: 'destructive', type: '3D AOE', desc: '4-way cross-axis plasma trench with full token & AutoSell accounting.' },
    { id: 'lightning', name: 'Thunderstrike', cat: 'destructive', type: '3D AOE', desc: 'Chained sky-to-ground lightning strikes carving consecutive craters.' },
    { id: 'nova_burst', name: 'Nova Burst', cat: 'mythic', type: 'Mythic 6-Act', desc: '7.5s Solar Supernova — 95-part 3D rig, ground sigil, 4 obelisks, lasers, skybeam & crater.' },
    { id: 'abyssal_leviathan', name: 'Abyssal Leviathan', cat: 'mythic', type: 'Mythic 7-Act', desc: '11.5s 170-part sculpted 3D Sea-Dragon — 24-part fanged head, arc-length spline body & plasma breath.' },
    { id: 'orbital_strike', name: 'Aegis Orbital Cannon', cat: 'mythic', type: 'Mythic 7-Act', desc: '11.0s 110-part Orbital Satellite overhead with lock-on reticle, 4 beacons, ion barrage & sweep.' },

    { id: 'frenzy', name: 'Mining Frenzy', cat: 'special', type: 'Booster', desc: 'Triggers a timed stacked multiplier surge.' }
  ];

  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 1600);
  }

  let activeEnchantCat = 'all';
  function renderEnchants(cat, query) {
    const body = document.getElementById('enchantRows');
    if (!body) return;
    const q = (query || '').trim().toLowerCase();
    const filtered = ENCHANTS.filter(e => {
      const catOk = cat === 'all' || e.cat === cat || (cat === 'destructive' && e.cat === 'mythic');
      const qOk = !q || e.name.toLowerCase().includes(q) || e.id.includes(q) || e.desc.toLowerCase().includes(q);
      return catOk && qOk;
    });
    body.innerHTML = filtered.map(e => {
      const tagCls = e.cat === 'mythic' ? 'tag mythic' : (e.cat === 'passive' ? 'tag passive' : 'tag');
      return `<tr>
        <td><strong>${e.name}</strong></td>
        <td><code>${e.id}</code></td>
        <td><span class="${tagCls}">${e.type}</span></td>
        <td>${e.desc}</td>
      </tr>`;
    }).join('');
  }

  document.querySelectorAll('[data-efilter]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-efilter]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeEnchantCat = btn.getAttribute('data-efilter');
      renderEnchants(activeEnchantCat, document.getElementById('searchInput')?.value || '');
    });
  });

  // Config file tabs
  document.querySelectorAll('[data-ctab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-ctab');
      document.querySelectorAll('[data-ctab]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('[data-cpanel]').forEach(p => {
        p.style.display = p.getAttribute('data-cpanel') === target ? 'block' : 'none';
      });
    });
  });

  // Search filter across enchants, commands, placeholders
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      renderEnchants(activeEnchantCat, q);
      document.querySelectorAll('table[data-filterable] tbody tr').forEach(tr => {
        tr.style.display = (!q || tr.textContent.toLowerCase().includes(q)) ? '' : 'none';
      });
    });
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInput.focus();
      }
    });
  }

  // Copy handlers
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const pre = btn.closest('.code-box')?.querySelector('pre');
      if (!pre) return;
      navigator.clipboard?.writeText(pre.textContent).then(() => toast('Copied to clipboard'));
    });
  });
  document.querySelectorAll('.copy-pill').forEach(el => {
    el.addEventListener('click', () => {
      navigator.clipboard?.writeText(el.textContent.trim()).then(() => toast('Copied ' + el.textContent.trim()));
    });
  });

  // Mobile sidebar
  const menuBtn = document.getElementById('menuBtn');
  const sidebar = document.getElementById('sidebar');
  if (menuBtn && sidebar) {
    menuBtn.addEventListener('click', () => sidebar.classList.toggle('open'));
    sidebar.querySelectorAll('a').forEach(a => a.addEventListener('click', () => sidebar.classList.remove('open')));
  }

  // Scroll spy for sidebar & right TOC
  const sections = Array.from(document.querySelectorAll('section.doc-section'));
  const allNav = Array.from(document.querySelectorAll('.sidebar a, .toc a'));
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const href = '#' + entry.target.id;
        allNav.forEach(a => a.classList.toggle('active', a.getAttribute('href') === href));
      }
    });
  }, { rootMargin: '-18% 0px -70% 0px' });
  sections.forEach(s => obs.observe(s));

  // EN / ES switch
  const I18N = {
    en: {
      title: 'InsanePrison Documentation',
      intro: 'Technical reference for InsanePrison — modular OP Prison Core for Spigot, Paper, and Purpur (1.8.8 to 1.21.4+). Covers installation, Omni-Pickaxe, 22 custom enchantments, Vault-synced AutoSell, YAML configuration, placeholders, and the Java API.',
      h_install: 'Installation & Requirements',
      h_pickaxe: 'Omni-Pickaxe & Skins',
      h_enchants: 'Enchantments',
      h_autosell: 'AutoSell & SellAll',
      h_economy: 'Currencies & Vault Economy',
      h_commands: 'Commands & Permissions',
      h_papi: 'PlaceholderAPI',
      h_configs: 'Configuration Files',
      h_api: 'Developer API & Addons',
      h_media: 'Screenshots & Clips'
    },
    es: {
      title: 'Documentación de InsanePrison',
      intro: 'Referencia técnica oficial de InsanePrison — OP Prison Core modular para Spigot, Paper y Purpur (1.8.8 a 1.21.4+). Incluye instalación, Omni-Pickaxe, 22 encantamientos, AutoSell con Vault, configuración YAML, placeholders y API Java.',
      h_install: 'Instalación y Requisitos',
      h_pickaxe: 'Omni-Pickaxe y Skins',
      h_enchants: 'Encantamientos',
      h_autosell: 'AutoSell y SellAll',
      h_economy: 'Monedas y Economía Vault',
      h_commands: 'Comandos y Permisos',
      h_papi: 'PlaceholderAPI',
      h_configs: 'Archivos de Configuración',
      h_api: 'API para Desarrolladores y Addons',
      h_media: 'Capturas y Clips'
    }
  };
  document.querySelectorAll('[data-lang]').forEach(btn => {
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-lang');
      document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('active', b === btn));
      const d = I18N[lang] || I18N.en;
      Object.keys(d).forEach(k => {
        const el = document.querySelector(`[data-i18n="${k}"]`);
        if (el) el.textContent = d[k];
      });
    });
  });

  // Auto-load real media from website/media/ when present
  document.querySelectorAll('[data-media-src]').forEach(stage => {
    const src = stage.getAttribute('data-media-src');
    const type = stage.getAttribute('data-media-type');
    if (type === 'video') {
      const v = document.createElement('video');
      v.src = src;
      v.autoplay = true;
      v.loop = true;
      v.muted = true;
      v.playsInline = true;
      v.controls = true;
      v.preload = 'metadata';
      v.addEventListener('loadeddata', () => {
        stage.innerHTML = '';
        stage.appendChild(v);
      });
    } else {
      const img = new Image();
      img.src = src;
      img.alt = stage.getAttribute('data-media-alt') || 'InsanePrison';
      img.addEventListener('click', () => window.open(src, '_blank', 'noopener'));
      img.onload = () => {
        stage.innerHTML = '';
        stage.appendChild(img);
      };
    }
  });

  renderEnchants('all', '');
})();
