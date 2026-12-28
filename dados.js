// Empreendimentos da Direcional em Manaus, como estavam no site da empresa em 28/12/2026: nome, bairro, situação, metragem, quartos, endereço.
// x, y: quilômetros na maquete (leste, sul). Vizinhos muito próximos foram afastados para não ficarem um em cima do outro.
const LINHAS = [["parque-ville-margarida", "Parque Ville Margarida", "Lago Azul", "Lançamento", 36.24, 36.24, "1 e 2 quartos", "Av. Comendador José Cruz, 1098", 2.344, -8.027],
  ["conquista-vila-norte", "Conquista Vila Norte", "Santa Etelvina", "Lançamento", 36.24, 38.32, "1 e 2 quartos", "ao lado do Shopping Via Norte", 3.382, -5.404],
  ["campos-das-torres", "Campos das Torres", "Lago Azul", "Lançamento", 36.0, 36.0, "1 e 2 quartos", "Rua Débla Henriques, 510", 3.77, -6.422],
  ["conquista-encontro-das-aguas", "Conquista Encontro das Águas", "Ponta Negra", "Lançamento", 41.37, 41.51, "2 quartos", "Av. Frederico Baird, 3110", -7.313, 0.117],
  ["viva-vida-safira", "Viva Vida Safira", "Colônia Terra Nova", "Lançamento", 40.67, 40.67, "2 quartos", "Rua Apoena, 120", -0.759, -2.671],
  ["parque-ville-lirio-rosa", "Parque Ville Lírio Rosa", "Lago Azul", "Lançamento", 40.67, 40.97, "1 e 2 quartos", "Av. Santa Tereza D’Ávila, 1096", 1.601, -6.038],
  ["parque-ville-lirio-azul", "Parque Ville Lírio Azul", "Lago Azul", "Lançamento", 40.0, 40.0, "2 quartos", "Av. Santa Tereza D’Ávila, 1096", 2.686, -6.225],
  ["bosque-das-torres", "Bosque das Torres", "Lago Azul", "Em obras", 36.0, 36.0, "2 quartos", "Rua Débla Henriques, 450", 3.422, -8.251],
  ["brisas-do-horizonte", "Brisas do Horizonte", "Coroado", "Em obras", 43.41, 45.67, "2 quartos", "Rua Ivailândia, 485", 5.863, 4.716],
  ["parque-ville-orquidea", "Parque Ville Orquídea", "Jardim Manaus", "Em obras", 41.36, 41.57, "1 e 2 quartos", "Av. Comendador José Cruz, 1026", 2.002, -7.045],
  ["viva-vida-coral", "Viva Vida Coral", "Colônia Terra Nova", "Obras avançadas", 40.67, 40.67, "2 quartos", "Av. Tude Moutinho, 1053", 1.169, -2.386],
  ["viva-vida-rio-tapajos", "Viva Vida Rio Tapajós", "Tarumã", "Obras avançadas", 36.24, 36.24, "2 quartos", "Av. do Turismo, 12850", -2.939, -1.119],
  ["conquista-jardim-norte", "Conquista Jardim Norte", "Santa Etelvina", "Obras avançadas", 36.24, 36.24, "2 quartos", "Rua Vicente Martins, 900", 3.002, -4.387],
  ["conquista-jardim-botanico", "Conquista Jardim Botânico", "Nova Cidade", "Obras avançadas", 40.67, 40.67, "2 quartos", "Av. Monsenhor Amâncio de Miranda, 200", 4.851, -6.13],
  ["village-torres", "Village Torres", "Lago Azul", "Pronto para morar", 36.24, 36.24, "2 quartos", "Rua Débla Henriques, 400", 4.149, -7.432],
  ["viva-vida-rio-amazonas", "Viva Vida Rio Amazonas", "Tarumã", "Pronto para morar", 36.24, 36.24, "2 quartos", "Av. do Turismo, 12686", -3.312, -2.357],
  ["solar-das-torres", "Solar das Torres", "Lago Azul", "Pronto para morar", 36.24, 36.24, "2 quartos", "Rua Débla Henriques, 330", 3.08, -7.233],
  ["conquista-topazio", "Conquista Topázio", "Colônia Terra Nova", "Pronto para morar", 41.36, 41.57, "2 quartos", "Av. Tude Moutinho, 945", 0.693, -1.408],
  ["conquista-via-norte", "Conquista Via Norte", "Santa Etelvina", "Pronto para morar", 40.4, 40.4, "2 quartos", "Rua Vicente Martins, 1020", 2.293, -5.198],
  ["conquista-rio-negro", "Conquista Rio Negro", "Ponta Negra", "Pronto para morar", 41.51, 41.51, "2 quartos", "Av. Frederico Baird, 2990", -6.221, -0.172],
  ["parque-ville-violeta", "Parque Ville Violeta", "Jardim Manaus", "Pronto para morar", 41.36, 41.57, "2 quartos", "Av. Comendador José Cruz, 919", 0.919, -6.912]];

// A Direcional não publica preços. Estes são valores de EXEMPLO por metro quadrado, só para a conta ter com o que trabalhar.
const M2 = { 'Lago Azul': 5500, 'Santa Etelvina': 5750, 'Jardim Manaus': 5450, 'Colônia Terra Nova': 5650, 'Nova Cidade': 5300, 'Tarumã': 6250, 'Coroado': 6100, 'Ponta Negra': 7100 };
const FASE = { 'Lançamento': .97, 'Em obras': 1, 'Obras avançadas': 1.025, 'Pronto para morar': 1.06 };
export const ANDAR = 20000; // cada andar da maquete vale isto
const LONGE = /^(Coroado|Ponta Negra)$/; // bairros que só entram no quadro quando a parcela chega perto deles
export const PREDIOS = LINHAS.map(([id, nome, bairro, fase, m, mMax, quartos, endereco, x, y]) => { const preco = Math.round(m * M2[bairro] * FASE[fase] / 1000) * 1000; return { id, nome, bairro, fase, m, mMax, quartos, endereco, x, y, longe: LONGE.test(bairro), preco, andares: preco / ANDAR, url: `https://www.direcional.com.br/empreendimentos/${id}/` }; });

// ---- a conta. Tabela Price, 420 meses, juros e subsídio dentro do que o Minha Casa, Minha Vida pratica no Norte. É estimativa, não é proposta.
export const MESES = 420, limitar = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), misturar = (a, b, t) => a + (b - a) * t;
export const juros = p => misturar(4.25, 8.16, limitar((p - 900) / 900));
export const financia = p => { const i = juros(p) / 1200; return p * (1 - (1 + i) ** -MESES) / i; };
export const subsidio = p => 45000 * limitar((1500 - p) / 1200) ** 1.3;
export const renda = p => p / .3;
export const cobre = (p, seu) => financia(p) + subsidio(p) + seu;
// quem paga o quê, na ordem em que os andares sobem
export function divide(preco, p, seu) { const s = Math.min(seu, preco), g = Math.min(subsidio(p), preco - s), b = Math.min(financia(p), preco - s - g); return { banco: b, subsidio: g, seu: s, falta: Math.max(0, preco - s - g - b) }; }
// a menor parcela que levanta o prédio inteiro
export function parcelaDe(preco, seu) { let a = 50, b = 6000; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; cobre(m, seu) >= preco ? b = m : a = m; } return Math.ceil(b / 10) * 10; }
