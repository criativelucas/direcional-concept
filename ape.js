// O apartamento por dentro, em cor chapada. A luz do céu e das lâmpadas vem calculada em cada ponto da malha (vazio, manhã, tarde, noite);
// o sol é de verdade: anda com a hora e recorta a sombra das janelas e dos móveis.
import * as T from './three/three.min.js';
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, suave = t => (t = lim(t), t * t * (3 - 2 * t));
export const PORTA = { x: 2.875, w: 1.95, h: 2.2, y: .06 }; // vão da varanda, por onde a página entra

const PONTO = `attribute vec4 cor,nor; uniform float t,chega[48]; uniform vec3 centro[48];
vec3 lugar(){ int i=int(nor.w+.5); vec3 p=position/3500.; float k=chega[i]; vec3 c=centro[i];
  if(k<1.){ float e=k<=0.?0.:1.+2.2*pow(k-1.,3.)+1.2*pow(k-1.,2.); p=c+(p-c)*vec3(e,e,mix(.2,1.,e)); p.z+=(1.-k)*(1.-k)*1.1; }
  if(cor.a>5.5&&cor.a<6.5) p.xy+=vec2(.35,1.)*sin(t*1.1+p.x*2.+p.z*1.4)*.022*max(0.,2.3-p.z);
  if(cor.a>9.5&&cor.a<10.5) p.xy+=sin(t*1.3+p.z*3.+p.x*5.)*.006*max(0.,p.z-c.z); return p; }`;
const VS = PONTO + `attribute vec4 la,lb; uniform float hora,ea,eb; varying vec3 vP,vN,vC,vV,vL; varying float vT;
vec3 luz(vec4 a){ float y=(a.x*256.+a.y)/65535.,s=y*y*24.; vec2 m=a.zw/255.*s; return vec3(m,max(0.,s-m.x-m.y)); }
void main(){ vec3 p=lugar(); vP=p; vN=nor.xyz; vC=pow(cor.rgb/255.,vec3(2.2)); vT=cor.a; vL=mix(luz(la)*ea,luz(lb)*eb,hora); vec4 w=modelMatrix*vec4(p,1.); vV=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FS = `precision highp float; varying vec3 vP,vN,vC,vV,vL; varying float vT; uniform float novo,noite,t,tela,px; uniform vec3 ceu,sd,sc; uniform mat4 SM; uniform sampler2DShadow mapa;
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } bool eh(float n){ return abs(vT-n)<.5; }
float linha(float d,float w){ float f=fwidth(d); return 1.-smoothstep(w,w+f*1.2,d); }
vec3 filme(vec3 x){ x*=.92; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
float sombra(vec3 p){ vec3 q=(SM*vec4(p,1.)).xyz*.5+.5; q.z-=.0007; float s=0.; for(int i=0;i<8;i++){ float a=float(i)*2.4,r=sqrt((float(i)+.5)/8.)*2.2*px; s+=texture(mapa,vec3(q.xy+vec2(cos(a),sin(a))*r,q.z)); } return s/8.; }
void main(){ vec3 n=normalize(vN),v=normalize(vV),nw=vec3(n.x,n.z,-n.y),a=vC,L=mix(vL,max(vL,vec3(.34)),novo); float brilho=0.; bool pano=eh(6.)||eh(10.);
  if(sc.r>.001){ float d=dot(n,sd); d=pano?abs(d)*.7:max(d,0.); if(d>0.) L+=sc*d*sombra(vP+(pano?sd*.05:n*.014)); }
  if(eh(1.)){ vec2 r=vec2(vP.x/1.25,vP.y/.19); r.x+=h1(vec2(floor(r.y),3.))*7.; vec2 f=fract(r); a*=mix(.95,1.04,h1(floor(r))); a*=1.-.30*max(linha(min(f.y,1.-f.y)*.19,.0011),linha(min(f.x,1.-f.x)*1.25,.0011)); brilho=.16; }
  else if(eh(2.)){ vec2 f=abs(fract(vP.xy/.60)-.5)*.60; a=mix(a,a*.80,linha(.30-max(f.x,f.y),.0018)); brilho=.22; }
  else if(eh(7.)){ vec2 g=(abs(n.x)>.6?vP.yz:vP.xz)/.20,i=floor(g),f=fract(g)-.5; float s=floor(h1(i+2.)*4.); for(int k=0;k<4;k++){ if(float(k)<s) f=vec2(-f.y,f.x); } float d=length(f+.5),w=fwidth(d); float m=smoothstep(.5+w,.5-w,d); vec3 az=h1(i+9.)<.22?vec3(1.,.55,.05):vec3(.03,.16,.62); a=mix(vec3(.90,.92,.96),az,m); vec2 b=abs(f); a=mix(a,vec3(.72,.76,.84),linha((.5-max(b.x,b.y))*.20,.0010)); }
  else if(eh(8.)) brilho=.5;
  vec3 c=a*L; c+=brilho*pow(1.-max(dot(nw,v),0.),4.)*mix(ceu*.5,L*.5,.5);
  if(eh(12.)){ float d=vP.x*.8+vP.z*.6-dot(v,vec3(.35,0.,.0)); float b=fract(d*1.5),w=fwidth(d*1.5); c=mix(vec3(.50,.68,.92),vec3(.80,.90,1.),max(smoothstep(w,-w,abs(b-.40)-.10),smoothstep(w,-w,abs(b-.62)-.03)))*mix(1.1,.75,noite); }
  if(eh(4.)) c=mix(c,vec3(1.,.70,.34)*2.6,noite*.92); if(eh(5.)) c=mix(c,mix(vec3(.10,.30,.13),vec3(.12,.24,.62),.5+.5*sin(t*.7))*1.2,tela); if(pano) c*=mix(1.14,1.05,noite);
  gl_FragColor=vec4(pow(filme(c),vec3(1./2.2))+(h1(gl_FragCoord.xy*.01)-.5)/255.,1.); }`;

// p: onde a câmera está; o: para onde olha. Em metros, na planta (x leste, y norte, z altura)
const ROTA = [
  { s: 0, p: [2.875, 1.55, 1.28], o: [2.875, -4, 1.02] }, { s: .06, p: [2.80, .30, 1.48], o: [2.90, -4.2, 1.05] }, // varanda
  { s: .125, p: [2.42, -.62, 1.52], o: [3.62, -3.7, .80] }, { s: .185, p: [2.50, -1.10, 1.52], o: [3.1, -4.2, .92] }, // sala
  { s: .215, p: [2.80, -2.25, 1.50], o: [.3, -2.55, 1.0] }, { s: .245, p: [2.02, -3.44, 1.50], o: [.45, -1.7, .98] }, { s: .275, p: [1.38, -3.52, 1.50], o: [.74, -.1, .95] }, { s: .31, p: [1.28, -2.95, 1.50], o: [.70, -.1, .92] }, // cozinha e serviço
  { s: .335, p: [1.80, -3.42, 1.50], o: [3.0, -1.9, 1.0] }, { s: .36, p: [2.42, -2.85, 1.50], o: [4.35, -3.35, .92] }, { s: .39, p: [2.72, -2.62, 1.50], o: [4.5, -3.55, .95] }, // jantar
  { s: .425, p: [4.05, -2.52, 1.50], o: [6.6, -2.55, 1.28] }, { s: .45, p: [5.30, -2.58, 1.52], o: [6.1, -4.1, 1.10] }, { s: .48, p: [5.30, -3.10, 1.60], o: [6.30, -4.20, .82] }, { s: .525, p: [5.28, -3.34, 1.60], o: [6.85, -4.00, .92] }, // banheiro
  { s: .555, p: [5.42, -2.66, 1.50], o: [7.2, -2.75, 1.3] }, { s: .58, p: [5.80, -2.46, 1.46], o: [6.1, .2, 1.0] }, { s: .615, p: [5.92, -2.18, 1.42], o: [5.25, .9, .72] }, { s: .67, p: [5.74, -1.50, 1.30], o: [5.14, .7, .52] }, // quarto das crianças
  { s: .71, p: [5.98, -2.42, 1.48], o: [7.4, -2.42, 1.25] }, { s: .755, p: [6.92, -2.36, 1.48], o: [8.9, -.92, .90] }, { s: .82, p: [7.12, -1.98, 1.44], o: [8.9, -.95, .94] }, // casal
  { s: .845, p: [7.05, -2.26, 1.48], o: [7.4, .5, 1.25] }, { s: .87, p: [6.62, -2.46, 1.50], o: [4.4, -1.9, 1.3] }, { s: .90, p: [4.7, -2.50, 1.50], o: [2.7, -1.3, 1.22] }, { s: .935, p: [3.20, -2.20, 1.50], o: [2.80, 1.6, 1.25] }, { s: 1, p: [2.95, -.95, 1.50], o: [2.88, 3.4, 1.40] }]; // de volta à varanda, já de noite
// quem chega quando (fração da visita)
const CHEGA = { tapete_sala: .065, estante: .075, sofa: .082, poltrona: .095, mesinha: .10, planta_sala: .11, cortinas: .07, gato: .13, quadros: .085, quadro_sala: .09, pendente: .11, jantar: .105, cadeiras: .115, entrada: .125, balcao: .07, cozinha: .075, armario: .09, fogao: .10, geladeira: .095, lavadora: .08, banquetas: .13, cafe: .145, abajur: .12, varanda: .15 };

// desfaz a compactação: canal por canal, byte por byte, cada valor é a diferença para o anterior
function abre(bin, [de, n, canais, by], C) { const b = new Uint8Array(bin, de, n * by), o = new C(n), N = n / canais; for (let c = 0; c < canais; c++) { let a = 0; for (let i = 0, j = c * N; i < N; i++, j++) { let d = b[j]; if (by > 1) { d |= b[j + n] << 8; if (by > 2) d |= b[j + 2 * n] << 16 | b[j + 3 * n] << 24; d = d >>> 1 ^ -(d & 1); } a = a + d | 0; o[i * canais + c] = a; } } return o; }

export async function criarApe(tela, { leve = false } = {}) {
  const r = new T.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' }); r.setClearColor('#0a2470'); r.autoClear = true;
  const [meta, bin] = await Promise.all([fetch('ape/ape.json').then(x => x.json()), fetch('ape/ape.bin').then(x => new Response(x.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())]);
  const cena = new T.Scene(), sombras = new T.Scene(), olhoSol = new T.Camera(), cam = new T.PerspectiveCamera(60, 1, .03, 200), chega = new Float32Array(48).fill(1), centro = Array.from({ length: 48 }, () => new T.Vector3()), nomes = {}; for (const [n, { i, a, b }] of Object.entries(meta.itens)) { nomes[n] = i; centro[i].set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, n === 'pendente' ? b[2] : a[2]); }
  const LADO = leve ? 1536 : 3072, rt = new T.WebGLRenderTarget(LADO, LADO, { depthTexture: new T.DepthTexture(LADO, LADO, T.UnsignedIntType), generateMipmaps: false }); rt.depthTexture.compareFunction = T.LessEqualCompare; rt.depthTexture.minFilter = rt.depthTexture.magFilter = T.LinearFilter;
  const U = { t: { value: 0 }, hora: { value: 0 }, ea: { value: 1 }, eb: { value: 1 }, noite: { value: 0 }, tela: { value: 0 }, ceu: { value: new T.Vector3() }, chega: { value: chega }, centro: { value: centro }, sd: { value: new T.Vector3(0, 1, .5) }, sc: { value: new T.Vector3() }, SM: { value: new T.Matrix4() }, mapa: { value: rt.depthTexture }, px: { value: 1 / LADO } }, mats = {}, geos = {}, luzes = {};
  for (const g of ['ARQ', 'MOV']) {
    const m = meta.grupos[g], n = m.v, geo = geos[g] = new T.BufferGeometry(), le = (k, C) => abre(bin, m[k], C), junta = (C, a, na, b, nb) => { const o = new C(n * 4); for (let i = 0; i < n; i++) { for (let k = 0; k < na; k++) o[i * 4 + k] = a[i * na + k]; if (b) o[i * 4 + 3] = b[i * nb]; } return o; }, tip = le('tip', Uint8Array);
    geo.setAttribute('position', new T.BufferAttribute(junta(Int16Array, le('pos', Int16Array), 3), 4)); geo.setAttribute('nor', new T.BufferAttribute(junta(Int8Array, le('nor', Int8Array), 3, tip.subarray(1), 2), 4)); geo.setAttribute('cor', new T.BufferAttribute(junta(Uint8Array, le('cor', Uint8Array), 3, tip, 2), 4)); geo.setIndex(new T.BufferAttribute(le('idx', Uint32Array), 1));
    luzes[g] = {}; for (const e of ['vazio', 'manha', 'tarde', 'noite']) if (m['l_' + e]) luzes[g][e] = new T.BufferAttribute(le('l_' + e, Uint8Array), 4); luzes[g].vazio ??= luzes[g].manha; geo.setAttribute('la', luzes[g].vazio); geo.setAttribute('lb', luzes[g].manha);
    const o = new T.Mesh(geo, mats[g] = new T.ShaderMaterial({ uniforms: { ...U, novo: { value: 0 } }, vertexShader: VS, fragmentShader: FS, side: T.DoubleSide })), s = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: U, colorWrite: false, side: T.DoubleSide, vertexShader: PONTO + 'uniform mat4 SM; void main(){ gl_Position=SM*vec4(lugar(),1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }' })); o.rotation.x = -Math.PI / 2; o.frustumCulled = s.frustumCulled = false; cena.add(o); sombras.add(s);
  }
  // câmera do sol: olha a casa inteira da direção dele
  const CANTOS = [0, 1, 2, 3, 4, 5, 6, 7].map(i => new T.Vector3(i & 1 ? 9.15 : -.15, i & 2 ? 1.1 : -4.45, i & 4 ? 2.7 : -.1)), eixo = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
  const viraSol = () => { eixo[2].copy(U.sd.value); eixo[0].set(-eixo[2].y, eixo[2].x, 0).normalize(); eixo[1].crossVectors(eixo[2], eixo[0]); const e = []; eixo.forEach((k, i) => { const d = CANTOS.map(c => c.dot(k)), a = Math.min(...d), b = Math.max(...d), z = (i === 2 ? -2 : 2) / (b - a); e.push(k.x * z, k.y * z, k.z * z, -(a + b) / 2 * z); }); U.SM.value.set(...e, 0, 0, 0, 1); };
  // lá fora: céu da hora e a cidade desenhada
  const fora = { a: { value: new T.Vector3() }, b: { value: new T.Vector3() }, cid: { value: null }, tom: { value: new T.Vector4() }, n: U.noite }, pano = new T.Mesh(new T.PlaneGeometry(150, 60), new T.ShaderMaterial({ uniforms: fora, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform vec3 a,b; uniform sampler2D cid; uniform vec4 tom; uniform float n; void main(){ vec3 c=mix(b,a,smoothstep(.30,.85,u.y)); vec2 q=vec2(fract(u.x*2.2),(u.y-.36)*5.4); if(q.y>0.&&q.y<.97){ vec4 k=texture2D(cid,q); float l=step(.75,k.r)*step(k.b,.5); c=mix(c,mix(k.rgb*tom.rgb,vec3(1.,.78,.35),l*n),k.a*tom.a); } else if(q.y<=0.) c=mix(c,vec3(.35,.5,.9)*tom.rgb,.9); gl_FragColor=vec4(c,1.); }' })); pano.position.set(5, 6, -46); pano.renderOrder = -1; cena.add(pano); const leste = new T.Mesh(pano.geometry, pano.material); leste.position.set(56, 6, 4); leste.rotation.y = -Math.PI / 2; leste.renderOrder = -1; cena.add(leste); // o banheiro dá para o leste
  // vapor do café
  const vN = 26, vg = new T.BufferGeometry(), vs = new Float32Array(vN * 3); for (let i = 0; i < vN; i++) vs.set([i / vN, i % 2, (i * .618) % 1], i * 3); vg.setAttribute('position', new T.BufferAttribute(vs, 3)); const vapU = { t: U.t, k: { value: 1 }, f: { value: 0 } }, vapor = new T.Points(vg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: vapU, vertexShader: 'uniform float t,k; varying float a; void main(){ float u=fract(position.x+t*.13); vec3 p=vec3(1.62+sin(u*7.+position.z*6.+t*.6)*.022*u,1.115+u*.24,position.y>.5?1.86:2.30); a=sin(u*3.1416); vec4 m=viewMatrix*vec4(p,1.); gl_PointSize=k*(.03+.06*u)/-m.z; gl_Position=projectionMatrix*m; }', fragmentShader: 'varying float a; uniform float f; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(1.,1.,1.,a*f*.16*smoothstep(.5,.05,d)); }' })); vapor.frustumCulled = false; cena.add(vapor);

  const cr = k => new T.CatmullRomCurve3(ROTA.map(q => new T.Vector3(q[k][0], q[k][2], -q[k][1])), false, 'centripetal'), via = cr('p'), olho = cr('o'), N = ROTA.length - 1, pos = new T.Vector3(), alvo = new T.Vector3(), ini = new T.Vector3(), ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  const passo = s => { let i = 0; while (i < N - 1 && s > ROTA[i + 1].s) i++; return (i + lim((s - ROTA[i].s) / (ROTA[i + 1].s - ROTA[i].s))) / N; };
  // hora do dia ao longo da visita: [de, para, começo, fim]
  const EXP = { vazio: 1, manha: 1, tarde: 1.05, noite: 1.2 }, HORAS = [['vazio', 'manha', .07, .16], ['manha', 'tarde', .37, .50], ['tarde', 'noite', .67, .75]], CEU = { vazio: ['#4F8FF0', '#CFE3FF', 1], manha: ['#4F8FF0', '#CFE3FF', 1], tarde: ['#6C78D8', '#FFB27A', 1], noite: ['#050F3C', '#1C3C9C', .34] }, SOL = { ...meta.sol, noite: [-.75, .62, .16, 0, 0, 0] }, lin = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), v3 = (o, a, b, t) => o.set(...a.map((x, i) => mix(x, b[i], t)));
  let W = 1, A = 1, feita = ''; const aqui = { x: 0, y: 0, g: 0 };
  return {
    r, U, chega, nomes, aqui, set cidade(c) { const x = new T.CanvasTexture(c); x.colorSpace = T.NoColorSpace; x.minFilter = T.LinearMipmapLinearFilter; fora.cid.value = x; },
    tamanho(w, h, dpr) { W = w; A = h; r.setPixelRatio(dpr); r.setSize(w, h, false); cam.aspect = w / h; vapU.k.value = h * dpr; }, ponteiro(x, y) { ptr.x = x; ptr.y = y; },
    // v: visita de 0 a 1. antes de entrar, vao = retângulo da janela na tela {x, y, w, h}: a câmera recua até o vão real cair exatamente em cima dele
    quadro(dt, t, v, vao, hFim = 1.1) {
      U.t.value = t; let h = HORAS[0]; for (const q of HORAS) if (v >= q[2] - .02) h = q; const m = suave((v - h[2]) / (h[3] - h[2])); U.hora.value = m; for (const g of ['ARQ', 'MOV']) { const a = luzes[g][h[0]], b = luzes[g][h[1]]; if (geos[g].attributes.la !== a) geos[g].setAttribute('la', a); if (geos[g].attributes.lb !== b) geos[g].setAttribute('lb', b); } U.ea.value = EXP[h[0]]; U.eb.value = EXP[h[1]]; U.noite.value = h[1] === 'noite' ? m : 0; U.tela.value = suave((v - .72) / .06); mats.MOV.uniforms.novo.value = 1 - suave((v - .14) / .04); // móvel recém-chegado não traz a sombra do que ainda vai pousar nele
      const [a0, a1, a2] = CEU[h[0]], [b0, b1, b2] = CEU[h[1]], s0 = SOL[h[0]], s1 = SOL[h[1]]; v3(fora.a.value, lin(a0), lin(b0), m); v3(fora.b.value, lin(a1), lin(b1), m); U.ceu.value.copy(fora.b.value); const k = mix(a2, b2, m); fora.tom.value.set(k, k, k * 1.05, .92); vapU.f.value = suave((v - .19) / .04) * (1 - suave((v - .40) / .05));
      v3(U.sd.value, s0.slice(0, 3), s1.slice(0, 3), m).normalize(); v3(U.sc.value, s0.slice(3), s1.slice(3), m);
      for (const [n, s] of Object.entries(CHEGA)) if (n in nomes) chega[nomes[n]] = lim((v - s) / .04);
      ptr.sx += (ptr.x - ptr.sx) * (1 - Math.exp(-dt * 4)); ptr.sy += (ptr.y - ptr.sy) * (1 - Math.exp(-dt * 4)); const alto = W < A, fov = alto ? 74 : mix(58, 64, lim((1.9 - W / A) / .8));
      const f0 = 46, tg = 2 * Math.tan(f0 * Math.PI / 360), Z0 = 1.42; if (vao) { const d = PORTA.h * A / (vao.h * tg), ppm = vao.h / PORTA.h; cam.fov = f0; cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.position.set(PORTA.x, Z0, -PORTA.y - d); cam.lookAt(PORTA.x, Z0, 0); cam.setViewOffset(W, A, W / 2 - (vao.x + vao.w / 2), A / 2 - (vao.y + vao.h / 2) + (Z0 - PORTA.h / 2) * ppm, W, A); }
      else { const u = passo(v), e = suave(v / .045), dz = hFim / tg; via.getPoint(u, pos); olho.getPoint(u, alvo); ini.set(PORTA.x, Z0, -PORTA.y - dz); pos.lerpVectors(ini, pos, e); ini.set(PORTA.x, Z0, 4); alvo.lerpVectors(ini, alvo, e); cam.clearViewOffset(); if (e < 1) cam.setViewOffset(W, A, 0, (Z0 - PORTA.h / 2) * A / hFim * (1 - e), W, A); cam.fov = mix(f0, fov, e); cam.updateProjectionMatrix(); cam.position.copy(pos); cam.position.y += Math.sin(t * .9) * .006; cam.lookAt(alvo); cam.rotateY(-ptr.sx * .10 * e); cam.rotateX(-ptr.sy * .06 * e); aqui.x = pos.x; aqui.y = -pos.z; aqui.g = Math.atan2(alvo.x - pos.x, pos.z - alvo.z); }
      const chave = leve ? m.toFixed(3) + h[0] + chega.reduce((a, b) => a + b, 0).toFixed(2) : ''; if (U.sc.value.x > .001 && (!leve || chave !== feita)) { feita = chave; /* no celular a sombra só é refeita quando algo muda */ viraSol(); r.setRenderTarget(rt); r.render(sombras, olhoSol); r.setRenderTarget(null); }
      r.render(cena, cam);
    }
  };
}
