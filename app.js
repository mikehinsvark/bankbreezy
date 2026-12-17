(() => {
  'use strict';
  const get = (s) => document.querySelector(s);
  // GitHub Pages serves 404.html for an agent's path. That page sends the
  // code to the real homepage, where all relative assets resolve normally.
  const url = new URL(location.href);
  const params = url.searchParams;
  function normalizeDacId(value) {
    const code = (value || '').trim();
    return /^(?:AA\d{4,8}|\d{9})$/i.test(code) ? code.toUpperCase() : null;
  }
  const pathCode = url.pathname.match(/^\/(?:bankbreezy\/)?([^/]+)\/?$/i)?.[1];
  const fromRoute = normalizeDacId(pathCode) || normalizeDacId(params.get('bbagent'));
  const legacy = [...params].find(([key]) => key.toLowerCase() === 'refid')?.[1] || '';
  // Only old refid links imply AA for bare digits. A numeric DAC path is literal.
  const explicitId = fromRoute || (/^\d{4,8}$/.test(legacy.trim()) ? 'AA' + legacy.trim() : normalizeDacId(legacy));
  const rep = explicitId || 'AA0233';
  if (fromRoute && url.protocol !== 'file:') {
    const prefix = url.pathname.startsWith('/bankbreezy/') ? '/bankbreezy/' : '/';
    url.pathname = prefix + rep;
    params.delete('bbagent');
    for (const key of [...params.keys()]) {
      if (key.toLowerCase() === 'refid') params.delete(key);
    }
    history.replaceState(history.state, '', url.href);
  }
  const dac = 'https://davidallencapital.com/';
  document.querySelectorAll('[data-apply]').forEach(a => {
    a.href = dac + 'business-capital-apply/' + rep;
    a.title = 'Apply on David Allen Capital (opens in a new tab)';
  });
  document.querySelectorAll('[data-program]').forEach(a => {
    a.href = dac + 'business-capital/' + rep;
  });
  // Only show the company link for an explicit agent, never the default.
  if (explicitId) {
    const bank = get('[data-bank]');
    bank.href = 'https://bankbreezy.com/' + rep.toLowerCase();
    bank.hidden = false;
  }

  const root = document.documentElement;
  const theme = get('#theme');
  function setMode(label) {
    root.dataset.theme = label;
    theme.title = 'Switch to ' + (label === 'light' ? 'dark' : 'light') + ' mode';
    theme.setAttribute('aria-label', theme.title);
  }
  setMode(root.dataset.theme);
  theme.onclick = event => {
    const selection = event.target.closest('span');
    const showBoth = theme.querySelector('.moon').offsetWidth && theme.querySelector('.sun').offsetWidth;
    if (showBoth && selection) setMode(selection.classList.contains('moon') ? 'dark' : 'light');
    else setMode(root.dataset.theme === 'dark' ? 'light' : 'dark');
    try { localStorage.setItem('bb-theme', root.dataset.theme); } catch {}
  };

  const menu = get('#menu');
  function toggleNav(open) {
    get('#primary').classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open ? 'Close navigation' : 'Open navigation');
    menu.querySelector('use').setAttribute('href',open ? '#i-close' : '#i-menu');
  }
  menu.onclick = () => toggleNav(menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click',e => { if (!menu.contains(e.target)) toggleNav(false); });
  document.addEventListener('keydown',e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      toggleNav(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin',e => {
    if (!e.target.closest('.topbar')) toggleNav(false);
  });

  const video = get('#video');
  const player = get('.player');
  const play = get('#play');
  if (video.showModal) play.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    video.showModal();
    player.replaceChildren(get('#embed').content.cloneNode(true));
    if (!get('#vimeo-api')) {
      const api = document.createElement('script');
      api.id = 'vimeo-api';
      api.src = 'https://player.vimeo.com/api/player.js';
      document.head.append(api);
    }
  });
  get('#close').onclick = () => video.close();
  video.addEventListener('click',e => {
    if (e.target === video) video.close();
  });
  video.addEventListener('close', () => {
    player.replaceChildren();
    play.focus({preventScroll:true});
  });

  const input = get('#sales');
  const slider = get('#slider');
  const output = get('#estimate');
  const note = get('#note');
  const defaultNote = note.textContent;
  const money = n => '$' + Math.round(n).toLocaleString('en-US');
  // Give more slider space to small businesses. Each segment joins at its endpoint.
  const revenueAt = i => i <= 35 ? 15000 + i*1000 :
    i <= 65 ? 50000 + (i-35)*5000 : 200000 + Math.round((i-65)*160/35)*5000;
  const steps = Array.from({length:101}, (_,i) => revenueAt(i));
  function update(n) {
    const pos = steps.reduce((best, value, i) => Math.abs(n - value) < Math.abs(n - steps[best]) ? i : best, 0);
    slider.value = pos;
    slider.setAttribute('aria-valuetext',money(steps[pos]));
    slider.style.setProperty('--pos', pos + '%');
    const below = n < 15000;
    const above = n > 4000000;
    output.classList.toggle('message', below || above);
    if (below || above) {
      output.value = below ? 'Below the sales minimum' : 'Above the estimate range';
      note.textContent = below ? 'This program generally requires at least $15,000 in sales in each of the last three months.' :
        'The published program tops out at $2 million. Ask a specialist to review your funding needs.';
      return;
    }
    const low = Math.max(10000, Math.round(n * .5));
    const high = Math.min(n * 2, 2000000);
    output.value = low === high ? money(high) : money(low) + ' – ' + money(high);
    note.textContent = defaultNote;
  }
  slider.addEventListener('input', () => {
    const amount = steps[slider.value];
    input.value = amount.toLocaleString('en-US');
    update(amount);
  });
  input.addEventListener('focus', () => input.select());
  input.addEventListener('input', () => {
    const digits = input.value.split('.')[0].replace(/[^0-9]/g,'').slice(0,10);
    input.value = digits;
    update(Number(digits));
  });
  input.addEventListener('blur', () => {
    const n = Number(input.value.replace(/,/g,''));
    input.value = n.toLocaleString('en-US');
    update(n);
  });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });
  update(50000);

  // Keep the active stop in sync with the actual layout, including open FAQs.
  const pager = get('#pager');
  const mobile = matchMedia('(max-width:850px)');
  const previous = get('#previous'), next = get('#next');
  const stops = [
    ['top','Overview'], ['uses','Funding uses'], ['calculator','Calculator'],
    ['process','How it works'], ['requirements','Requirements'], ['faq','FAQs'], ['apply','Apply']
  ].map(([id,label]) => {
    const link = document.createElement('a');
    link.href = '#' + id;
    link.title = label;
    link.setAttribute('aria-label',label);
    get('.stops').append(link);
    return {id,label,link,target:document.getElementById(id)};
  });
  const positions = () => {
    const end = Math.max(0,root.scrollHeight - innerHeight);
    const offset = parseFloat(getComputedStyle(root).scrollPaddingTop);
    return stops.filter(stop => mobile.matches || stop.id !== 'requirements')
      .map(stop => {
        const y = stop.target.getBoundingClientRect().top + scrollY - offset;
        return {...stop, y:stop.id === 'top' ? 0 : stop.id === 'apply' ? end : Math.min(end,y)};
      }).filter((stop,i,all) => i === 0 || stop.y > all[i-1].y + 12);
  };
  let waypoints = [], index = 0;
  function locate() {
    index = 0;
    waypoints.forEach((stop,i) => {
      if (scrollY >= stop.y - 12) index = i;
    });
    const active = waypoints[index];
    if (active.link.hasAttribute('aria-current')) return;
    stops.forEach(s => s.link.removeAttribute('aria-current'));
    active.link.setAttribute('aria-current','location');
    get('#current-section').textContent = active.label;
    pager.style.setProperty('--progress', ((index+1)/waypoints.length)*100 + '%');
    previous.disabled = index === 0;
    next.disabled = index === waypoints.length-1;
  }
  function measure() {
    waypoints = positions();
    stops.forEach(s => {
      s.link.hidden = !waypoints.some(w => w.id === s.id);
      s.link.removeAttribute('aria-current');
    });
    locate();
  }
  function go(step) {
    const target = waypoints[index + step];
    if (target) window.scrollTo({top:target.y,behavior:'auto'});
  }
  previous.onclick = () => go(-1);
  next.onclick = () => go(1);
  window.addEventListener('scroll',locate,{passive:true});
  window.addEventListener('resize',measure);
  pager.hidden = false;
  measure();
  if (window.ResizeObserver) new ResizeObserver(measure).observe(document.body);

  const glowAllowed = matchMedia('(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference)');
  document.querySelectorAll('[data-glow]').forEach(panel => {
    let frame;
    function clear() {
      cancelAnimationFrame(frame);
      panel.classList.remove('lit');
    }
    panel.addEventListener('pointermove', e => {
      if (!glowAllowed.matches || e.pointerType !== 'mouse') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = panel.getBoundingClientRect();
        panel.style.setProperty('--gx', (e.clientX-box.left)+'px');
        panel.style.setProperty('--gy', (e.clientY-box.top)+'px');
        panel.classList.add('lit');
      });
    }, {passive:true});
    panel.addEventListener('pointerleave',clear);
    panel.addEventListener('pointercancel',clear);
    glowAllowed.addEventListener('change',clear);
  });
})();
