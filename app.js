// A rolagem conta a história: obra em 2D, janela, apartamento em 3D, simulação. Um número só, s, manda em tudo.
import { PREDIOS, ANDAR, cobre, divide, parcelaDe, renda, limitar as lim, misturar as mix } from './dados.js';
import { criarObra, carrega, figura, rampa, suave } from './obra.js';
import { criarSimula, PAGA } from './simula.js';
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], raiz = document.documentElement, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, toque = matchMedia('(pointer: coarse)').matches;
// rolagem -> cena: a obra para enquanto as fotos do lazer passam, e a visita ao apartamento anda com mais calma
const NO = [[0, 0], [10.42, 10.42], [12.7, 10.42], [15.68, 13.4], [25.9, 20.4], [26.9, 21.4]], LAZER = [10.42, 12.7], FUNDO = 26.9, liga = (v, de, para) => { let i = 1; while (i < NO.length - 1 && v > NO[i][de]) i++; const a = NO[i - 1], b = NO[i]; return mix(a[para], b[para], lim((v - a[de]) / (b[de] - a[de] || 1))); }, cenaDe = u => liga(u, 0, 1), rolagemDe = s => liga(s, 1, 0);
const CASA = 13.4, SAI = 20.4, PASSA = [20.55, 21.35], FIM = 21.4; // fim do zoom, fim da visita, seta que troca de cena, simulação
const ETAPAS = [['Início', 0], ['Terreno', 1.5], ['Fundação', 3.0], ['Estrutura', 4.8], ['Gente', 6.5], ['Instalações', 7.9], ['Fachada', 9.15], ['Lazer', 10.3], ['Luzes', 11.8], ['Apartamento', 13.7], ['Simulação', FIM]];
const rolo = $('#rolo'), tela = $('#tela'), falas = $$('.fala').map(el => { const [de, ate] = el.dataset.v ? el.dataset.v.split(',').map(v => CASA + v * (SAI - CASA)) : [+el.dataset.de, +el.dataset.ate]; return { el, de, ate, clube: ate === LAZER[0] }; }), passa = $('#passa'), seta = $('#passa i');
const lerU = () => lim(scrollY / Math.max(1, rolo.offsetHeight - innerHeight)) * FUNDO, irPara = (s, liso) => scrollTo({ top: rolagemDe(s) / FUNDO * (rolo.offsetHeight - innerHeight), behavior: liso && !quieto ? 'smooth' : 'instant' });
let u = 0, s = 0, g = 0, W = 1, A = 1, dpr = 1, t = 0, chegou = 0, obra = null, ape = null, sim = null, salto = null, sobre = null;

// ================= elevador
const andares = ETAPAS.map(([nome, v]) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>${nome}</span><i></i>`; b.addEventListener('click', () => vai(v)); $('#elevador').append(b); return { b, v }; });
// perto, desliza; longe, a seta atravessa a tela e já se está lá
const poe = v => { u = v; s = cenaDe(u); g = lim((u - LAZER[0]) / (LAZER[1] - LAZER[0])); };
function vai(v) { if (Math.abs(rolagemDe(v) - u) < 2.6 || quieto) { irPara(v, true); if (quieto) poe(rolagemDe(v)); } else if (!salto) salto = { t: 0, v }; }
$('#pula').addEventListener('click', () => vai(FIM)); $('header a').addEventListener('click', e => { e.preventDefault(); vai(0); });

// ================= textos
function textos() {
  for (const q of falas) { const a = q.de < 0 ? lim((chegou - 1.1) / .5) : rampa(s, q.de, q.de + .13), z = q.clube && g > 0 ? rampa(g, .02, .08) : rampa(s, q.ate, q.ate + .12), o = a * (1 - z), k = o.toFixed(3); if (q.k === k) continue; q.k = k; q.el.style.opacity = k; q.el.style.visibility = o > .01 ? 'visible' : 'hidden'; q.el.style.transform = `translateY(${((1 - a) * 34 - z * 34).toFixed(1)}px)`; }
  let on = 0; andares.forEach((q, i) => { if (s >= q.v - .55) on = i; }); if (g > 0 && g < 1) on = 7; andares.forEach((q, i) => { q.b.toggleAttribute('aria-current', i === on); q.b.classList.toggle('foi', i < on); });
  raiz.classList.toggle('visita', s > 12.35 && s < PASSA[0]); raiz.classList.toggle('andando', s > CASA + .115 * (SAI - CASA)); // aviso inteiro antes dos cômodos, curto durante o passeio
  raiz.classList.toggle('tinta', !(g > .03 && g < .97) && (s > 1.02 && s < 7.05 || s > 8.7 && s < 10.95 || s > 13.3 && s < CASA + .69 * (SAI - CASA)));
}

// ================= fotos do lazer: cada uma entra em seta por cima da outra
const FOTOS = ['piscina', 'piscina das crianças', 'playground', 'quadra', 'academia ao ar livre', 'churrasqueira', 'salão de festas', 'espaço pet', 'rede no fim da tarde'], clube = $('#clube'), nomeFoto = $('#nomeFoto b'), fotos = FOTOS.map((n, i) => { const f = new Image(); f.alt = n; f.decoding = 'async'; $('#fotos').append(f); return f; });
const carregaFotos = () => fotos.forEach((f, i) => { f.src = `lazer/${i}.webp`; f.decode().catch(() => {}); });
let foto = -1; function lazer() {
  const on = g > 0 && g < 1; clube.style.visibility = on ? 'visible' : 'hidden'; if (!on) { foto = -1; return; }
  const q = g * (FOTOS.length + .75), pt = W > A ? 20 : 42, fim = suave((q - FOTOS.length - .1) / .62), n = lim(Math.floor(q - .28), 0, FOTOS.length - 1);
  fotos.forEach((f, i) => { const p = q - i, vis = p > 0 && p < 1.7 || i === FOTOS.length - 1 && p > 0; f.style.visibility = vis ? 'inherit' : 'hidden'; if (!vis) return; const x = mix(-pt, 101, suave(p / .58)); f.style.clipPath = `polygon(0 0,${x}% 0,${x + pt}% 50%,${x}% 100%,0 100%)`; f.style.transform = `scale(${mix(1.16, 1, lim(p / 1.6)).toFixed(4)})`; });
  const x = mix(-pt, 101, fim); clube.style.clipPath = fim ? `polygon(${x}% 0,101% 0,101% 100%,${x}% 100%,${x + pt}% 50%)` : 'none'; clube.classList.toggle('dito', q > .3);
  if (n !== foto) { foto = n; nomeFoto.textContent = FOTOS[n] + '.'; if (!quieto) nomeFoto.animate([{ transform: 'translateY(.5em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.2,.9,.2,1)' }); }
}

// ================= planta do apartamento: mostra onde a visita está e leva a cada cômodo
const planta = $('#planta'), COMODOS = [['Varanda', 160, -100, 240, 100, .03], ['Sala', 170, 0, 230, 425, .15, 'M170 0H400V205H490V425H170Z'], ['Cozinha', 0, 0, 160, 400, .285], ['Quarto das crianças', 410, -100, 240, 295, .635], ['Banheiro', 500, 305, 230, 120, .495], ['Quarto do casal', 660, -20, 240, 315, .79]].map(([n, x, y, w, h, v, d]) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d ?? `M${x} ${y}h${w}v${h}h${-w}Z`); p.setAttribute('role', 'button'); p.setAttribute('tabindex', '0'); p.setAttribute('aria-label', n); const t = document.createElementNS('http://www.w3.org/2000/svg', 'title'); t.textContent = n; p.append(t); const ir = () => vai(CASA + v * (SAI - CASA)); p.addEventListener('click', ir); p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ir(); } }); planta.append(p); return { p, x, y, w, h }; });
const eu = document.createElementNS('http://www.w3.org/2000/svg', 'path'); eu.setAttribute('d', 'M0-46 34 36 0 14-34 36Z'); eu.id = 'eu'; planta.append(eu);
function ondeEstou() { const { x, y, g } = ape.aqui, X = x * 100, Y = -y * 100; eu.setAttribute('transform', `translate(${X.toFixed(0)} ${Math.max(-108, Y).toFixed(0)}) rotate(${(g * 57.3).toFixed(0)})`); const acha = (X, Y) => COMODOS.find(c => X > c.x && X < c.x + c.w && Y > c.y - (c.y < -90 ? 80 : 0) && Y < c.y + c.h), c = acha(X, Y) ?? acha(X + Math.sin(g) * 110, Y - Math.cos(g) * 110); /* do corredor, vale o cômodo para onde se olha */ for (const q of COMODOS) q.p.classList.toggle('aqui', q === c); }

// ================= simulação
const real = v => 'R$\u00a0' + Math.round(v).toLocaleString('pt-BR'), mil = v => v < 1000 ? real(v) : `R$\u00a0${Math.round(v / 1000)}\u00a0mil`, MIN = 300, MAX = 2400, CURVA = 1.3;
const valorDe = x => Math.round((MIN + (MAX - MIN) * x ** CURVA) / 10) * 10, lugarDe = p => lim((p - MIN) / (MAX - MIN)) ** (1 / CURVA), trilho = $('#parcela'), num = $('#num'), aviso = $('#aviso'), marcas = $('#marcas'), paga = $('#paga');
let parcela = MIN, mostra = MIN, seu = 10000, soJa = false, focado = null, voa = null, balao = null, ultimo = null, ultimoT = -9, abriu = false;
const marca = new Map(PREDIOS.map(p => { const i = document.createElement('i'); i.style.height = `${mix(16, 42, lim((p.andares - 9) / 7))}px`; marcas.append(i); return [p.id, i]; }));
const NOMES = { seu: 'FGTS e poupança', subsidio: 'subsídio do governo', banco: 'financiamento', falta: 'ainda faltam' }, linhas = Object.keys(NOMES).map(k => { const li = document.createElement('li'); li.style.setProperty('--c', PAGA[k]); li.innerHTML = '<b></b><span></span>'; paga.append(li); return { k, li }; });
const noBairro = b => (/^(Tarumã|Coroado|Jardim|Lago)/.test(b) ? 'no ' : /^Santa/.test(b) ? 'em ' : 'na ') + b;
function conta() {
  trilho.style.setProperty('--p', `${(lugarDe(parcela) * 100).toFixed(2)}%`); $('#trilho').style.setProperty('--q', lugarDe(parcela).toFixed(4)); trilho.setAttribute('aria-valuetext', `${real(parcela)} por mês`); $('#saldo').textContent = seu ? real(seu) : 'nada';
  const vale = PREDIOS.filter(p => !soJa || p.fase === 'Pronto para morar'), lista = vale.map(p => ({ p, pede: parcelaDe(p.preco, seu) })).sort((a, b) => a.pede - b.pede), cabem = lista.filter(x => x.pede <= parcela), prox = lista.find(x => x.pede > parcela);
  for (const p of PREDIOS) { const fora = !vale.includes(p), pede = parcelaDe(p.preco, seu), i = marca.get(p.id), d = divide(p.preco, parcela, seu); i.style.left = `${lugarDe(pede) * 100}%`; i.className = (fora ? 'fora' : pede <= parcela ? 'cabe' : '') + (focado === p.id ? ' agora' : ''); sim?.alvo(p.id, abriu ? (pede <= parcela ? p.andares : Math.floor(Math.min(cobre(parcela, seu) / ANDAR, p.andares - .15))) : 0, fora, { banco: d.banco / ANDAR, subsidio: d.subsidio / ANDAR, seu: d.seu / ANDAR }); }
  sim?.leva(Math.max(0, sim.P.findIndex(o => o.p === (prox?.p ?? cabem.at(-1)?.p)) - 1.5)); const n = cabem.length, onde = soJa ? 'prontos para morar' : 'em Manaus';
  $('#frase').innerHTML = (n === 0 ? 'Aumente a parcela e encontre o seu.' : n === lista.length ? `Todos os ${n} condomínios ${onde} cabem no seu bolso.` : n === 1 ? `1 condomínio ${soJa ? 'pronto para morar' : onde} já cabe no seu bolso.` : `${n} condomínios ${onde} já cabem no seu bolso.`) + `<span>${prox ? `Por mais ${real(prox.pede - parcela)} por mês, você leva o <a href="#" role="button" data-ir="${prox.pede}">${prox.p.nome}</a>, ${noBairro(prox.p.bairro)}.` : `Para renda familiar a partir de ${real(renda(parcela))}.`}</span>`;
  $('#lista ul').innerHTML = cabem.map(({ p, pede }) => `<li>${p.nome}, ${p.bairro}: ${real(pede)} por mês</li>`).join(''); if (focado) ficha(); else if (balao) avisa(PREDIOS.find(p => p.id === balao), true);
}
function ficha() {
  const p = PREDIOS.find(x => x.id === focado), d = divide(p.preco, parcela, seu), pede = parcelaDe(p.preco, seu), cabe = pede <= parcela, F = $('#ficha'); F.querySelector('h3').textContent = p.nome; F.querySelector('.onde').textContent = `${p.bairro}. ${p.m.toLocaleString('pt-BR')}${p.mMax > p.m ? ' a ' + p.mMax.toLocaleString('pt-BR') : ''} m², ${p.quartos}. ${p.fase}. Preço de exemplo: ${mil(p.preco)}.`;
  F.querySelector('.sit').textContent = cabe ? `Pode ser seu por ${real(pede)} ao mês, com renda familiar a partir de ${real(renda(pede))}.` : `Por ${real(pede)} ao mês, ele pode ser seu.`; F.querySelector('.botoes').innerHTML = (cabe ? `<a class="bt vermelho" href="${p.url}" target="_blank" rel="noopener">Quero conhecer</a>` : `<button type="button" class="bt vermelho" data-ir="${pede}">Ajustar minha parcela</button>`) + '<button type="button" class="bt vazado" id="volta">Ver os outros</button>';
  let base = 0; for (const { k, li } of linhas) { const v = d[k], n = v / ANDAR; li.meio = base + n / 2; base += n; li.vale = v >= 900 && !(cabe && k === 'falta'); li.classList.toggle('vis', li.vale); li.children[0].textContent = mil(v); li.children[1].textContent = NOMES[k]; }
}
function muda(p, daBarra) { parcela = Math.round(lim(p, MIN, MAX) / 10) * 10; if (!daBarra) trilho.value = Math.round(lugarDe(parcela) * 1000); conta(); }
function ate(p, dur = 1.1) { if (quieto) return muda(p); voa = { de: lugarDe(parcela), para: lugarDe(p), t: 0, dur, p }; }
function entra(id) { focado = id; sim.foco(id); raiz.classList.toggle('focado', !!id); esconde(); conta(); }
const esconde = () => { aviso.classList.remove('vis'); balao = ultimo = null; sim?.aponta(null); };
function avisa(p, fixo) { const pede = parcelaDe(p.preco, seu); aviso.innerHTML = `<b>${p.nome}</b>a partir de ${real(pede)} por mês`; aviso.dataset.id = p.id; aviso.classList.add('vis'); fixo ? balao = p.id : (ultimo = p.id, ultimoT = t); }
let fio = false; function fios() {
  const larga = W / A > 1.05, vis = linhas.filter(q => q.li.vale).reverse(), esp = larga ? 10 : 6, y0 = larga ? 96 : 112; let ant = -1e9, x = ''; const pts = vis.map(q => ({ q, a: sim.lado(focado, q.li.meio) })); for (const o of pts) { o.h = o.q.li.offsetHeight; o.y = Math.max(o.a[1] - o.h / 2, ant + esp, y0); ant = o.y + o.h; } const sobra = ant - (A - $('#dock').offsetHeight - (larga ? 16 : $('#ficha').offsetHeight + 20)); if (sobra > 0) for (const o of pts) o.y -= sobra;
  for (const { q, a, y, h } of pts) { const u = Math.min(a[0] + (larga ? 74 : 26), W - q.li.offsetWidth - 8); q.li.style.transform = `translate(${u.toFixed(1)}px,${y.toFixed(1)}px)`; x += `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${(u - 4).toFixed(1)} ${(y + h / 2).toFixed(1)}" stroke="${PAGA[q.k]}"/>`; } $('#fios').innerHTML = x; fio = true; }
function simulacao(dt, ligada) {
  if (ligada && !abriu) { abriu = true; conta(); ate(900, 2.6); setTimeout(() => raiz.classList.add('convida'), quieto ? 0 : 3400); } if (!ligada) { if (focado) entra(null); return; }
  if (voa) { voa.t += dt / voa.dur; const e = lim(voa.t); muda(valorDe(mix(voa.de, voa.para, 1 - (1 - e) ** 3))); if (e >= 1) { muda(voa.p); voa = null; } }
  mostra += (parcela - mostra) * (quieto ? 1 : 1 - Math.exp(-dt * 14)); const m = Math.abs(parcela - mostra) < 4 ? parcela : Math.round(mostra / 10) * 10; if (num.v !== m) { num.v = m; num.textContent = m.toLocaleString('pt-BR'); } const l = mix(62, W / A > 1.05 ? 125 : 98, lugarDe(mostra)); if (Math.abs((num.w ?? 0) - l) > .2) { num.w = l; $('#valor').style.fontStretch = `${l.toFixed(1)}%`; }
  sim.quadro(dt, t); const id = balao ?? (t - ultimoT < 2.4 ? ultimo : null); if (id && !focado) { const [x, y] = sim.topo(id), w = aviso.offsetWidth / 2; aviso.style.transform = `translate(${lim(x, w + 8, W - w - 8).toFixed(1)}px,${Math.max(70, y).toFixed(1)}px) translate(-50%,-100%)`; } else if (!balao) aviso.classList.remove('vis'); if (focado) fios(); else if (fio) { $('#fios').innerHTML = ''; fio = false; }
}

// ================= laço
let antes = performance.now(), media = 16, quadros = 0, manual = false, forcado = null;
function quadro(agora, passo) {
  const cru = agora - antes, dt = passo ?? lim(cru / 1000, .001, .05); antes = agora; t += dt; chegou += dt; const alvo = lerU(); poe(forcado ?? (quieto || Math.abs(alvo - u) < .001 ? alvo : u + (alvo - u) * (1 - Math.exp(-dt * 8))));
  // a seta que troca de cena: pela rolagem ou por um salto do elevador
  let p = lim((s - PASSA[0]) / (PASSA[1] - PASSA[0])), depois = p >= .5; if (salto) { salto.t += dt / .95; if (salto.t >= .5 && salto.v !== null) { irPara(salto.v); poe(rolagemDe(salto.v)); salto.v = null; } p = lim(salto.t); if (salto.t >= 1) salto = null; depois = s >= PASSA[1] - .2; }
  passa.style.visibility = p > 0 && p < 1 ? 'visible' : 'hidden'; if (p > 0 && p < 1) { const L = Math.max(W, A) * 1.9; seta.style.transform = `translateX(${mix(-L * 1.02, W * 1.02, p).toFixed(0)}px)`; }
  const naSim = depois || s >= PASSA[1], no3d = !naSim && s > obra.ZOOM[0] + .17, so3d = no3d && s >= CASA && !!ape; raiz.classList.toggle('simula', naSim); raiz.classList.toggle('casa3d', no3d); raiz.classList.toggle('so3d', so3d);
  if (naSim) simulacao(dt, true); else { simulacao(dt, false); if (!so3d) obra.quadro(dt, t, Math.min(s, CASA), quieto ? 9 : chegou - .35, !ape); /* sem o 3D, a janela mostra a cena desenhada */ if (no3d && ape) { const f = obra.furo; if (so3d || f.h > 26) ape.quadro(dt, t, lim((s - CASA) / (SAI - CASA)), so3d ? null : f, obra.alturaFim()); if (so3d) ondeEstou(); } }
  textos(); lazer(); if (cru < 200 && !passo) { quadros++; media += (cru - media) * .04; if (media > 37 && dpr > 1 && quadros > 100) { dpr = Math.max(1, dpr - .3); media = 16; quadros = 0; mede(true); } } if (!manual) requestAnimationFrame(quadro);
}
function mede(mantem) { W = innerWidth; A = $('#palco').offsetHeight; if (!mantem) dpr = Math.min(devicePixelRatio || 1, 1.5); $('#fios').setAttribute('viewBox', `0 0 ${W} ${A}`); obra?.tamanho(W, A, dpr); sim?.tamanho(W, A, dpr, $('#dock').offsetHeight); ape?.tamanho(W, A, dpr); }

// ================= mãos
const solta = () => { voa = null; raiz.classList.remove('convida'); }, naSim = () => raiz.classList.contains('simula');
trilho.addEventListener('input', () => { solta(); muda(valorDe(trilho.value / 1000), true); }); trilho.addEventListener('keydown', e => { const d = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10, PageUp: 100, PageDown: -100 }[e.key]; if (d) { e.preventDefault(); solta(); muda(parcela + d); } });
$('#guardado').addEventListener('input', e => { solta(); seu = +e.target.value; conta(); }); $('#quando').addEventListener('change', e => { soJa = e.target.value === 'ja'; if (soJa && focado && PREDIOS.find(p => p.id === focado).fase !== 'Pronto para morar') entra(null); conta(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) { e.preventDefault(); solta(); ate(+b.dataset.ir); } if (e.target.closest('#volta')) { const id = focado; entra(null); trilho.focus({ preventScroll: true }); avisa(PREDIOS.find(p => p.id === id)); } });
aviso.addEventListener('click', () => entra(aviso.dataset.id)); addEventListener('keydown', e => { if (e.key === 'Escape' && focado && !$('#conta').open) entra(null); }); $('#abre').addEventListener('click', () => $('#conta').showModal()); $('#fecha').addEventListener('click', () => $('#conta').close());
{ const p = $('#pega'); let x = null, de = 0; p.addEventListener('pointerdown', e => { solta(); x = e.clientX; de = lugarDe(parcela); p.setPointerCapture(e.pointerId); }); p.addEventListener('pointermove', e => { if (x !== null) muda(valorDe(lim(de + (e.clientX - x) / W * 1.1))); }); for (const k of ['pointerup', 'pointercancel']) p.addEventListener(k, () => { x = null; }); }
{ let x = null, y0 = 0, andou = 0; addEventListener('pointermove', e => { const u = e.clientX / W * 2 - 1, v = e.clientY / A * 2 - 1; if (!toque) { obra?.ponteiro(u, v); ape?.ponteiro(u, v); } if (toque || !sim) return; if (naSim()) { if (focado || e.target !== tela) return; const id = sim.acha(e.clientX, e.clientY); tela.classList.toggle('sobre', !!id); if (id !== balao) { if (id) { avisa(PREDIOS.find(p => p.id === id), true); sim.aponta(id); } else esconde(); } } else tela.classList.toggle('sobre', s > 11.3 && s < 12.3 && !!obra.acha(e.clientX, e.clientY)); }, { passive: true });
  tela.addEventListener('pointerdown', e => { x = e.clientX; y0 = e.clientY; andou = 0; }); tela.addEventListener('pointermove', e => { if (x === null) return; andou += Math.abs(e.clientX - x) + Math.abs(e.clientY - y0); if (naSim() && toque && !focado) sim.arrasta(e.clientX - x); x = e.clientX; y0 = e.clientY; }); tela.addEventListener('pointercancel', () => { x = null; });
  tela.addEventListener('pointerup', e => { x = null; if (andou > 10 || !sim) return; if (naSim()) { const id = sim.acha(e.clientX, e.clientY); if (id && !focado) entra(id); } else if (s > 11.3 && s < 12.3) { const j = obra.acha(e.clientX, e.clientY); if (j) obra.alterna(j); } }); }
addEventListener('resize', () => { if (innerWidth !== W || Math.abs($('#palco').offsetHeight - A) > 1) mede(); }); new ResizeObserver(() => { raiz.style.setProperty('--pe', `${$('#dock').offsetHeight}px`); sim?.tamanho(W, A, dpr, $('#dock').offsetHeight); }).observe($('#dock')); if (toque) $$('[data-toque]').forEach(e => { e.textContent = e.dataset.toque; });

// ================= partida: a obra entra logo; o apartamento carrega enquanto se rola
history.scrollRestoration = 'manual';
Promise.all([carrega(), document.fonts.load('900 40px Archivo')]).then(() => {
  obra = criarObra(tela); sim = criarSimula(tela, PREDIOS, quieto); sim.aoPronto = p => { if (!focado && !balao && t - ultimoT > .25) avisa(p); }; mede(); conta(); poe(lerU()); $('#carrega').classList.add('foi'); chegou = s > .5 ? 9 : 0; requestAnimationFrame(a => { antes = a; quadro(a); });
  import('./ape.js').then(m => m.criarApe($('#dentro'), { leve: toque })).then(a => { const k = document.createElement('canvas'), h = figura('horizonte', 1.5); k.width = 2048; k.height = 364; k.getContext('2d').drawImage(h, 0, 0, 2048, 364); a.cidade = k; ape = a; mede(true); raiz.classList.add('tem3d'); carregaFotos(); [.05, .3, .65, .9].forEach((v, i) => setTimeout(() => { if (!raiz.classList.contains('casa3d')) a.quadro(0, 0, v, null); }, 1500 + i * 400)); /* aquece cada hora do dia antes de alguém chegar lá */ }).catch(e => { carregaFotos(); console.error('Sem o apartamento em 3D:', e); });
  window.__dir = { em(v) { irPara(v); poe(rolagemDe(v)); chegou = 9; }, fixa(v) { forcado = rolagemDe(v); chegou = 9; }, rola(v) { forcado = v; chegou = 9; }, casa(v) { this.fixa(CASA + v * (SAI - CASA)); }, get s() { return s; }, get media() { return media; }, get ape() { return ape; }, entra, ate, muda, vai };
}).catch(e => { console.error(e); $('#carrega').classList.add('foi'); });
