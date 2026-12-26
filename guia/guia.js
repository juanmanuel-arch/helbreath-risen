// La guía: el nivel que eliges arriba queda guardado y marca en cada página lo que ya te sirve.
const $ = (i) => document.getElementById(i), todos = (q, d = document) => [...d.querySelectorAll(q)], llano = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let nivel = 1, puesto = false; try { const g = +localStorage.getItem('guia_nivel'); puesto = g > 0; nivel = Math.min(150, Math.max(1, g || 1)); } catch { /* sin guardado */ }
const nv = $('nv'); // Sin nivel elegido no se apaga nada: quien llega por primera vez ve todo.
function marca() {
  nv.value = nivel; nv.style.setProperty('--p', `${(nivel - 1) / 1.49}%`); $('nvN').textContent = nivel;
  todos('[data-de]').forEach((a) => a.classList.toggle('aqui', puesto && nivel >= +a.dataset.de && (nivel < +a.dataset.a || +a.dataset.a === 150)));
  for (const t of todos('tbody')) { let ult = null; for (const f of t.querySelectorAll('tr[data-n]')) { f.classList.remove('aqui'); f.classList.toggle('lejos', puesto && +f.dataset.n > nivel + 15); if (puesto && +f.dataset.n <= nivel) ult = f; } ult?.classList.add('aqui'); }
  todos('.set[data-n]').forEach((a) => a.classList.toggle('ya', nivel >= +a.dataset.n)); todos('.mapas [data-n]').forEach((a) => { const si = nivel >= +a.dataset.n && (!+a.dataset.h || nivel <= +a.dataset.h); a.classList.toggle('ya', puesto && si); a.classList.toggle('lejos', puesto && !si); });
  if ($('solo')?.checked) pinta();
}
nv.addEventListener('input', () => { nivel = +nv.value; puesto = true; try { localStorage.setItem('guia_nivel', nivel); } catch { /* sin guardado */ } marca(); });
$('menu').addEventListener('click', (e) => { const si = $('nav').classList.toggle('si'); e.currentTarget.setAttribute('aria-expanded', si); });
// ---------- items
let van = 60; const limpia = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function pinta() {
  const q = llano($('q').value.trim()), t = $('tipo').value, solo = $('solo').checked, o = $('orden').value; let l = ITEMS.filter((i) => (!t || i[1] === t) && (!solo || i[3] <= nivel) && (!q || llano([i[0], i[1], i[6], i[9], ...i[7].map((d) => d[0])].join(' ')).includes(q)));
  l = l.sort((a, b) => (o === 'f' ? b[8] - a[8] : o === 'p' ? b[5] - a[5] : a[3] - b[3] || a[5] - b[5])); $('cuantos').textContent = l.length === 1 ? '1 item' : `${l.length.toLocaleString('es-CL')} items`;
  $('lista').innerHTML = l.slice(0, van).map((i) => `<article class="it"><img loading="lazy" src="img/i/${i[2]}.webp" alt=""><div><h3>${limpia(i[0])}</h3><p>${limpia(i[6])}${i[6] && !/[.!?]$/.test(i[6]) ? '.' : ''}</p><p class="num">${[i[1] + (i[9] ? `, set ${i[9]}` : ''), i[4] && `Pide ${i[4]}`, i[5] && `${i[5].toLocaleString('es-CL')} de oro`].filter(Boolean).join('. ')}.${i[11] ? ' <span class="raro">Raro</span>' : ''}</p>${i[7].length ? `<p class="num">Lo suelta ${i[7].map(([m, p]) => `${limpia(m)} (${p})`).join(', ')}</p>` : ''}</div></article>`).join('') || '<p>No hay items así. Prueba con otra palabra o sube tu nivel en la barra de arriba.</p>'; $('mas').hidden = l.length <= van;
}
if ($('lista')) { for (const i of ['q', 'tipo', 'orden', 'solo']) $(i).addEventListener('input', () => { van = 60; pinta(); }); $('mas').addEventListener('click', () => { van += 60; pinta(); }); const p = new URLSearchParams(location.search).get('q'); if (p) $('q').value = p; pinta(); }
// ---------- buscar en magias y monstruos
$('qm')?.addEventListener('input', (e) => { const q = llano(e.target.value.trim()); todos('.circ').forEach((s) => { let n = 0; todos('[data-b]', s).forEach((a) => { a.hidden = !llano(a.dataset.b).includes(q); if (!a.hidden) n++; }); s.hidden = !n; }); });
// ---------- los videos andan solo cuando se ven
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (quieto) todos('video').forEach((v) => (v.controls = true)); else { const o = new IntersectionObserver((l) => l.forEach((x) => (x.isIntersecting ? x.target.play().catch(() => 0) : x.target.pause())), { threshold: 0.35 }); todos('video').forEach((v) => o.observe(v)); }
marca();
