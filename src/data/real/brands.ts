// CATÁLOGO REAL — marcas y tablas de tallas oficiales.
// Solo se incluye una tabla cuando se ha leído en la web de la propia marca. Si no, no hay tabla
// y el recomendador lo dice en lugar de inventar una equivalencia.
import type { Brand } from '@/domain/types';
import { registerBrands, type SizeChart } from '@/data/demo/brands';

export const REAL_SEEN_AT = '2026-11-16';

export const REAL_BRANDS: Brand[] = [
  { id: 'cos', name: 'COS', demo: false, blurb: 'Minimalismo y sastrería relajada.', sizingNote: 'COS publica rangos de cuerpo por talla; muchos cortes son relaxed, así que mira también las medidas de la ficha.', store: 'cos.com', url: 'https://www.cos.com/es-es/men/view-all', markets: ['ES', 'UE'] },
  { id: 'uniqlo', name: 'UNIQLO', demo: false, blurb: 'Básicos funcionales a buen precio.', sizingNote: 'Tabla oficial para pantalones y vaqueros. Para las partes de arriba UNIQLO solo da medidas de cada prenda en su ficha.', store: 'uniqlo.com', url: 'https://www.uniqlo.com/es/es/men', markets: ['ES', 'UE'] },
  { id: 'camper', name: 'Camper', demo: false, blurb: 'Calzado mallorquín.', sizingNote: 'Guía oficial de Camper por largo de pie.', store: 'camper.com', url: 'https://www.camper.com/es_ES/hombre/zapatos', markets: ['ES', 'UE'] },
  { id: 'newbalance', name: 'New Balance', demo: false, blurb: 'Zapatillas.', sizingNote: 'Tallas EU con medios números: no hay 41 ni 46 justos.', store: 'newbalance.es', url: 'https://www.newbalance.es/es/574/', markets: ['ES', 'UE'] },
  { id: 'levis', name: "Levi's", demo: false, blurb: 'Vaqueros.', sizingNote: 'Cintura en pulgadas; el largo (30/32/34) lo eliges aparte.', store: 'levi.com', markets: ['ES', 'UE'] },
  { id: 'carhartt', name: 'Carhartt WIP', demo: false, blurb: 'Ropa de trabajo llevada a la calle.', sizingNote: 'Tallaje fiel según la marca: tu cintura en pulgadas. El largo se elige aparte.', store: 'carhartt-wip.com', markets: ['ES', 'UE'] },
  { id: 'milfshakes', name: 'Milfshakes', demo: false, blurb: 'Streetwear español de sudaderas y camisetas gráficas.', sizingNote: 'Solo publica medidas de la prenda en plano en cada ficha, no del cuerpo: míralas en la tienda.', store: 'milfshakes.es', url: 'https://milfshakes.es', markets: ['ES', 'UE'] },
  { id: 'scuffers', name: 'Scuffers', demo: false, blurb: 'Sudaderas boxy de algodón grueso, de Madrid.', sizingNote: 'Solo publica medidas de la prenda en plano: compárala con una sudadera tuya.', store: 'scuffers.com', url: 'https://scuffers.com', markets: ['ES', 'UE'] },
  { id: 'uo', name: 'Urban Outfitters', demo: false, blurb: 'Streetwear y marcas propias (BDG, iets frans…).', sizingNote: 'Guía general de la tienda; en sus marcas baggy la prenda ya viene holgada.', store: 'urbanoutfitters.com', url: 'https://www.urbanoutfitters.com/es-es/mens-clothing', markets: ['ES', 'UE'] },
  { id: 'jackjones', name: 'Jack & Jones Plus Size', demo: false, blurb: 'Básicos, vaqueros y sudaderas en tallas grandes (hasta 8XL y 56).', sizingNote: 'Guía Plus Size oficial; da un valor por talla y repartimos el rango entre tallas. Mira en la ficha qué tallas quedan.', store: 'jackjones.com', url: 'https://www.jackjones.com/es-es/tallas-grandes', markets: ['ES', 'UE'] },
  { id: 'adidas', name: 'adidas', demo: false, blurb: 'Sudaderas y chándal; ropa hasta 3XL (algunas hasta 4XL).', sizingNote: 'Guía oficial de adidas.es. Mira en la ficha si queda tu talla.', store: 'adidas.es', url: 'https://www.adidas.es/hombre-ropa', markets: ['ES', 'UE'] },
  { id: 'nike', name: 'Nike', demo: false, blurb: 'Sudaderas y pantalones Club, de XS a 3XL (algunos modelos, 4XL).', sizingNote: 'Guía oficial de Nike en pulgadas, pasada a cm. Mira en la ficha qué tallas quedan.', store: 'nike.com', url: 'https://www.nike.com/es/w/hombre-club-fleece-ropa-6ymx6za5r7sznik1', markets: ['ES', 'UE'] },
  { id: 'kiabi', name: 'Kiabi', demo: false, blurb: 'Tallas grandes de hombre hasta 7XL y 72, a buen precio.', sizingNote: 'Guía oficial de tallas grandes (3XL–7XL y 54–72). Mira en la ficha si queda tu talla.', store: 'kiabi.es', url: 'https://www.kiabi.es/v/tallas-grandes-hombre', markets: ['ES'] },
  { id: 'cya', name: 'C&A', demo: false, blurb: 'Básicos de tallas grandes muy baratos: camisetas, chinos, sudaderas y chaquetas.', sizingNote: 'Tabla oficial de C&A (iguales en todos sus países). Tu talla es la 3XL arriba y la W50 en pantalón; mira en la ficha si queda.', store: 'c-and-a.com', url: 'https://www.c-and-a.com/es/es/shop/hombre-tallas-grandes', markets: ['ES', 'UE'] },
  { id: 'jp1880', name: 'JP1880', demo: false, blurb: 'Marca alemana solo de tallas grandes (hasta 8XL): jerséis, chinos, pantalón de vestir y abrigos para diario y trabajo.', sizingNote: 'Tabla de su asesor de tallas: arriba 3XL o 4XL (pecho 126–133 / 134–141), pantalón 4XL (cintura 126–135). Se compra en zalando.es; mira allí si queda tu talla.', store: 'zalando.es', url: 'https://www.zalando.es/ropa-de-punto-para-hombre/jp1880', markets: ['ES', 'UE'] },
  { id: 'dutti', name: 'Massimo Dutti', demo: false, blurb: 'Sastrería y clásicos.', sizingNote: 'No hemos podido leer su guía de tallas: consúltala en la ficha del producto.', store: 'massimodutti.com', markets: ['ES', 'UE'] },
];

const COS_GUIDE = 'https://ae.cos.com/en/fragments/pdp/size-guide/size-guide-men';

export const REAL_CHARTS: SizeChart[] = [
  {
    brandId: 'cos', group: 'tops', title: 'COS · hombre · partes de arriba, chaquetas y abrigos', sourceUrl: COS_GUIDE,
    rows: [
      { size: 'XS', chest: [78, 86] }, { size: 'S', chest: [86, 94] }, { size: 'M', chest: [94, 102] }, { size: 'L', chest: [102, 110] },
      { size: 'XL', chest: [110, 118] }, { size: 'XXL', chest: [118, 126] }, { size: '3XL', chest: [126, 134] },
    ],
    note: 'Guía oficial de COS para hombre: contorno de pecho del cuerpo, en cm.',
  },
  {
    brandId: 'cos', group: 'bottoms', title: 'COS · hombre · pantalones (tallas EU)', sourceUrl: COS_GUIDE, derived: true,
    rows: [
      { size: '40', waist: [66, 70] }, { size: '42', waist: [70, 74] }, { size: '44', waist: [74, 78] }, { size: '46', waist: [78, 82] },
      { size: '48', waist: [82, 86] }, { size: '50', waist: [86, 90] }, { size: '52', waist: [90, 94.25] }, { size: '54', waist: [94.25, 98.5] },
      { size: '56', waist: [98.5, 103] }, { size: '58', waist: [103, 107.5] },
    ],
    note: 'COS publica la cintura por pareja de tallas (EU 44–46: 74–82 cm; 48–50: 82–90 cm…). Aquí cada pareja se reparte a partes iguales, por eso la confianza nunca es alta.',
  },
  {
    brandId: 'cos', group: 'belts', title: 'COS · hombre · cinturones', sourceUrl: COS_GUIDE,
    rows: [{ size: 'XS', waist: [66, 74] }, { size: 'S', waist: [74, 82] }, { size: 'M', waist: [82, 90] }, { size: 'L', waist: [90, 98.5] }, { size: 'XL', waist: [98.5, 107.5] }],
    note: 'Guía oficial de COS para hombre: contorno de cintura, en cm.',
  },
];

const UO_GUIDE = 'https://www.urbanoutfitters.com/help/size-charts';
const LEVIS_GUIDE = 'https://www.levi.com/ES/es_ES/info/sizechart';
const NB_GUIDE = 'https://www.newbalance.es/en/size-guide.html';

REAL_CHARTS.push(
  {
    brandId: 'uo', group: 'tops', title: 'Urban Outfitters · hombre · partes de arriba', sourceUrl: UO_GUIDE,
    rows: [
      { size: 'XS', chest: [86, 91], waist: [70, 75] }, { size: 'S', chest: [91, 97], waist: [75, 80] }, { size: 'M', chest: [97, 102], waist: [80, 85] },
      { size: 'L', chest: [102, 109], waist: [85, 93] }, { size: 'XL', chest: [109, 117], waist: [93, 100] }, { size: 'XXL', chest: [117, 125], waist: [100, 108] },
    ],
    note: 'Guía general de Urban Outfitters para hombre (medidas del cuerpo, en cm). Vale para sus marcas propias; cada prenda puede tallar distinto.',
  },
  {
    brandId: 'uo', group: 'bottoms', title: 'Urban Outfitters · hombre · pantalones (tallas XS–XXL)', sourceUrl: UO_GUIDE,
    rows: [
      { size: 'XS', waist: [68.5, 73.5], hip: [84, 89] }, { size: 'S', waist: [73.5, 78.5], hip: [89, 94] }, { size: 'M', waist: [78.5, 85], hip: [94, 100.5] },
      { size: 'L', waist: [85, 92.5], hip: [100.5, 108] }, { size: 'XL', waist: [92.5, 100.5], hip: [108, 115.5] }, { size: 'XXL', waist: [100.5, 108], hip: [115.5, 123] },
    ],
    note: 'Guía general de Urban Outfitters para hombre (medidas del cuerpo, en cm). Solo para pantalones con talla de letra; los vaqueros van por cintura en pulgadas y su guía no trae esa tabla.',
  },
  {
    brandId: 'levis', group: 'bottoms', title: "Levi's · hombre · vaqueros (cintura en pulgadas)", sourceUrl: LEVIS_GUIDE, derived: true,
    rows: [{ size: '28', waist: [69.8, 72.4] }, { size: '29', waist: [72.4, 75.0] }, { size: '30', waist: [75.0, 77.5] }, { size: '31', waist: [77.5, 80.0] }, { size: '32', waist: [80.0, 82.5] }, { size: '33', waist: [82.5, 85.1] }, { size: '34', waist: [85.1, 87.7] }, { size: '35', waist: [87.7, 90.2] }, { size: '36', waist: [90.2, 94.0] }, { size: '38', waist: [94.0, 99.0] }, { size: '40', waist: [99.0, 104.1] }],
    note: "Levi's publica una cintura por talla (30: 76,2 cm; 32: 81,3 cm…). Aquí cada talla cubre hasta la mitad del salto con la siguiente, por eso la confianza nunca es alta.",
  },
  {
    brandId: 'levis', group: 'tops', title: "Levi's · hombre · partes de arriba", sourceUrl: LEVIS_GUIDE,
    rows: [
      { size: 'XS', chest: [81.3, 86.4], waist: [66, 71.1] }, { size: 'S', chest: [88.9, 94], waist: [73.7, 78.7] }, { size: 'M', chest: [96.5, 101.6], waist: [81.3, 86.4] },
      { size: 'L', chest: [104.1, 109.2], waist: [88.9, 94] }, { size: 'XL', chest: [111.8, 116.8], waist: [96.5, 101.6] }, { size: 'XXL', chest: [119.4, 124.5], waist: [104.1, 109.2] },
      { size: '3XL', chest: [127, 132.1], waist: [111.8, 116.8] }, { size: '4XL', chest: [137.2, 142.2], waist: [122, 127] }, { size: '5XL', chest: [157.5, 162.6], waist: [132.1, 137.2] },
    ],
    note: "Guía oficial de Levi's para hombre: medidas del cuerpo, en cm.",
  },
  {
    brandId: 'newbalance', group: 'shoes', title: 'New Balance · hombre/unisex · calzado (EU)', sourceUrl: NB_GUIDE, derived: true,
    rows: [{ size: '38', foot: [23.0, 23.5] }, { size: '38.5', foot: [23.5, 24] }, { size: '39.5', foot: [24.0, 24.5] }, { size: '40', foot: [24.5, 25] }, { size: '40.5', foot: [25.0, 25.5] }, { size: '41.5', foot: [25.5, 26] }, { size: '42', foot: [26.0, 26.5] }, { size: '42.5', foot: [26.5, 27] }, { size: '43', foot: [27.0, 27.5] }, { size: '44', foot: [27.5, 28] }, { size: '44.5', foot: [28.0, 28.5] }, { size: '45', foot: [28.5, 29] }, { size: '45.5', foot: [29.0, 29.5] }, { size: '46.5', foot: [29.5, 30] }, { size: '47', foot: [30.0, 30.5] }, { size: '47.5', foot: [30.5, 31] }],
    note: 'New Balance publica un largo de pie por talla (EU 42: 26,5 cm; EU 43: 27,5 cm…). Aquí cada talla cubre el medio centímetro anterior. Ojo: no tiene 41 ni 46 justos, salta a 41,5 y 46,5.',
  },
);

const CAMPER_GUIDE = 'https://www.camper.com/en_US/men/shoes/motel/camper-motel-36732-002';
const UQ_BOTTOMS = 'https://www.uniqlo.com/ca/en/size/404999.html';
const UQ_TAG = 'https://faq-us.uniqlo.com/articles/en_US/FAQ/How-can-I-figure-out-my-size/?l=en_US&fs=RelatedArticle';
const CARHARTT_DK = 'https://us.carhartt-wip.com/en-us/products/double-knee-pant-black-rinsed-1313';

REAL_CHARTS.push(
  {
    brandId: 'camper', group: 'shoes', title: 'Camper · hombre · calzado (EU)', sourceUrl: CAMPER_GUIDE,
    rows: [{ size: '39', foot: [24.4, 25.0] }, { size: '40', foot: [25.1, 25.7] }, { size: '41', foot: [25.8, 26.3] }, { size: '42', foot: [26.4, 27.0] }, { size: '43', foot: [27.1, 27.7] }, { size: '44', foot: [27.8, 28.3] }, { size: '45', foot: [28.4, 29.0] }, { size: '46', foot: [29.1, 29.7] }, { size: '47', foot: [29.8, 30.3] }],
    note: 'Guía oficial de Camper: largo del pie en cm para cada talla europea. Mide del talón a la punta del dedo más largo.',
  },
  {
    brandId: 'uniqlo', group: 'bottoms', title: 'UNIQLO · hombre · pantalones con talla de letra (cintura del cuerpo)', sourceUrl: UQ_BOTTOMS,
    rows: [
      { size: 'S', waist: [68, 76] }, { size: 'M', waist: [76, 84] }, { size: 'L', waist: [84, 92] },
      { size: 'XL', waist: [92, 100] }, { size: 'XXL', waist: [100, 108] }, { size: '3XL', waist: [108, 116] },
    ],
    note: 'Medidas del cuerpo que publica UNIQLO para sus pantalones de hombre de S a 3XL. La XS no aparece en su tabla.',
  },
  {
    brandId: 'uniqlo', group: 'bottoms', forTypes: ['jeans'], title: 'UNIQLO · hombre · vaqueros (cintura en pulgadas)', sourceUrl: UQ_TAG, derived: true,
    rows: [{ size: '28', waist: [69.8, 72.4] }, { size: '29', waist: [72.4, 75.0] }, { size: '30', waist: [75.0, 77.5] }, { size: '31', waist: [77.5, 80.0] }, { size: '32', waist: [80.0, 82.5] }, { size: '33', waist: [82.5, 85.1] }, { size: '34', waist: [85.1, 87.7] }, { size: '35', waist: [87.7, 90.2] }, { size: '36', waist: [90.2, 94.0] }, { size: '38', waist: [94.0, 99.0] }, { size: '40', waist: [99.0, 104.1] }],
    note: 'UNIQLO indica que la talla de la etiqueta es la medida del cuerpo: un 32 es una cintura de 32 pulgadas (81,3 cm). El rango de cada talla lo repartimos nosotros hasta la mitad del salto con la siguiente.',
  },
  {
    brandId: 'carhartt', group: 'bottoms', title: 'Carhartt WIP · Double Knee Pant (cintura en pulgadas)', sourceUrl: CARHARTT_DK, derived: true,
    rows: [{ size: '26', waist: [64.7, 67.3] }, { size: '27', waist: [67.3, 69.8] }, { size: '28', waist: [69.8, 72.4] }, { size: '29', waist: [72.4, 75.0] }, { size: '30', waist: [75.0, 77.5] }, { size: '31', waist: [77.5, 80.0] }, { size: '32', waist: [80.0, 82.5] }, { size: '33', waist: [82.5, 85.1] }, { size: '34', waist: [85.1, 88.9] }, { size: '36', waist: [88.9, 94.0] }, { size: '38', waist: [94.0, 99.0] }, { size: '40', waist: [99.0, 104.1] }],
    note: 'Carhartt dice que este pantalón tiene tallaje fiel: la talla es tu cintura en pulgadas (32 = 81,3 cm). El rango de cada talla lo repartimos nosotros. El largo (30, 32 o 34) se elige aparte.',
  },
);

// Tallas grandes (21 nov 2026): tiendas cuyas guías oficiales llegan a pecho 133 / cintura 130 / cadera 138.
const JJ_GUIDE = 'https://www.jackjones.com/es-ad/tallas-grandes/guia-de-tallas-plus-size';
const ADIDAS_TOPS = 'https://www.adidas.es/on/demandware.store/Sites-adidas-ES-Site/es_ES/Page-Include?cid=size-chart-size-m_tops';
const ADIDAS_PANTS = 'https://www.adidas.es/on/demandware.store/Sites-adidas-ES-Site/es_ES/Page-Include?cid=size-chart-size-m_track';
const KIABI_GUIDE = 'https://www.kiabi.es/servicios/guia-de-tallas-hombre.html';
const mid = (pts: [string, number][], half: number) => pts.map(([size, v]) => ({ size, v, lo: v - half, hi: v + half }));
REAL_CHARTS.push(
  {
    brandId: 'jackjones', group: 'tops', title: 'Jack & Jones · Plus Size · partes de arriba', sourceUrl: JJ_GUIDE, derived: true,
    rows: mid([['2XL', 120], ['3XL', 128], ['4XL', 136], ['5XL', 144], ['6XL', 152], ['7XL', 160], ['8XL', 168]], 4).map((x) => ({ size: x.size, chest: [x.lo, x.hi] as [number, number] })),
    note: 'La guía Plus Size da un solo pecho por talla (3XL 128, 4XL 136, 5XL 144 cm…). El rango de cada talla es el punto medio entre una y otra.',
  },
  {
    brandId: 'jackjones', group: 'bottoms', title: 'Jack & Jones · Plus Size · pantalones', sourceUrl: JJ_GUIDE, derived: true,
    rows: [['40', 106, 117], ['42', 111, 122], ['44', 116, 127], ['46', 121, 132], ['48', 126, 137], ['50', 131, 142], ['52', 136, 147], ['54', 141, 152], ['56', 146, 157]]
      .map(([size, w, h]) => ({ size: String(size), waist: [Number(w) - 2.5, Number(w) + 2.5] as [number, number], hip: [Number(h) - 2.5, Number(h) + 2.5] as [number, number] })),
    note: 'La guía Plus Size da un valor de cintura del pantalón y de cadera por talla (50 = cintura 131, cadera 142 cm). El rango es el punto medio entre tallas. El largo (30/32/34) va aparte.',
  },
  {
    brandId: 'adidas', group: 'tops', title: 'adidas · hombre · camisetas, sudaderas y chaquetas', sourceUrl: ADIDAS_TOPS,
    rows: [
      { size: 'XS', chest: [82, 87], waist: [71, 75], hip: [82, 86] }, { size: 'S', chest: [88, 94], waist: [76, 82], hip: [87, 93] },
      { size: 'M', chest: [95, 102], waist: [83, 90], hip: [94, 101] }, { size: 'L', chest: [103, 111], waist: [91, 99], hip: [102, 110] },
      { size: 'XL', chest: [112, 121], waist: [100, 109], hip: [111, 119] }, { size: '2XL', chest: [122, 132], waist: [110, 121], hip: [120, 128] },
      { size: '3XL', chest: [133, 144], waist: [122, 134], hip: [129, 138] },
    ],
    note: 'Guía oficial de adidas.es: medidas del cuerpo, en cm.',
  },
  {
    brandId: 'adidas', group: 'bottoms', title: 'adidas · hombre · pantalones y chándal', sourceUrl: ADIDAS_PANTS,
    rows: [
      { size: 'XS', waist: [71, 75], hip: [82, 86] }, { size: 'S', waist: [76, 82], hip: [87, 93] }, { size: 'M', waist: [83, 90], hip: [94, 101] },
      { size: 'L', waist: [91, 99], hip: [102, 110] }, { size: 'XL', waist: [100, 109], hip: [111, 119] }, { size: '2XL', waist: [110, 121], hip: [120, 128] },
      { size: '3XL', waist: [122, 134], hip: [129, 138] },
    ],
    note: 'Guía oficial de adidas.es (entrepierna 82 cm en 3XL).',
  },
  {
    brandId: 'kiabi', group: 'tops', title: 'Kiabi · tallas grandes · partes de arriba', sourceUrl: KIABI_GUIDE, derived: true,
    rows: [['3XL', 129, 132], ['4XL', 133, 140], ['5XL', 141, 148], ['6XL', 149, 156], ['7XL', 157, 164]]
      .map(([size, lo, hi]) => ({ size: String(size), chest: [Number(lo), Number(hi)] as [number, number] })),
    note: 'Kiabi da el pecho de cada talla (3XL = 132; 4XL = 136 y 140; 5XL = 144 y 148 cm…). Cada talla va desde el valor de la anterior hasta el suyo.',
  },
  {
    brandId: 'kiabi', group: 'bottoms', title: 'Kiabi · tallas grandes · pantalones (54–72)', sourceUrl: KIABI_GUIDE, derived: true,
    rows: [['54', 118, 128], ['58', 122, 132], ['60', 126, 136], ['62', 130, 140], ['64', 134, 144], ['66', 138, 148], ['68', 142, 152], ['70', 146, 156], ['72', 150, 160]]
      .map(([size, w, h]) => ({ size: String(size), waist: [Number(w) - 2, Number(w) + 2] as [number, number], hip: [Number(h) - 2, Number(h) + 2] as [number, number] })),
    note: 'Kiabi da un valor de cintura y cadera por talla (62 = cintura 130, cadera 140 cm). El rango es ±2 cm.',
  },
);

// C&A (10 dic 2026): la guía de c-and-a.com no se deja leer (la tabla se carga después), así que se ha leído
// en una copia de la tabla oficial de su web polaca publicada en quicksize.fr (26 oct 2026). C&A usa las mismas tallas en todos sus países.
const CYA_GUIDE = 'https://www.c-and-a.com/pl/pl/shop/service/produkty-dostepnosc/tabela-rozmiarow';
REAL_CHARTS.push(
  {
    brandId: 'cya', group: 'tops', title: 'C&A · hombre · partes de arriba (tallas de letra)', sourceUrl: CYA_GUIDE,
    rows: [['XL', 114, 118, 102, 107], ['XXL', 123, 128, 113, 119], ['3XL', 133, 138, 125, 131], ['4XL', 143, 148, 137, 143], ['5XL', 153, 158, 149, 155], ['6XL', 163, 168, 161, 167]]
      .map(([size, c1, c2, w1, w2]) => ({ size: String(size), chest: [Number(c1), Number(c2)] as [number, number], waist: [Number(w1), Number(w2)] as [number, number] })),
    note: 'Tabla oficial de C&A: pecho y cintura del cuerpo por talla de letra (3XL = pecho 133–138, cintura 125–131 cm). Leída en la copia de quicksize.fr porque la web de C&A no muestra la tabla sin navegador.',
  },
  {
    brandId: 'cya', group: 'bottoms', title: 'C&A · hombre · pantalones y vaqueros (W)', sourceUrl: CYA_GUIDE, derived: true,
    rows: [['W46', 119], ['W48', 124], ['W50', 129], ['W52', 134], ['W54', 139]]
      .map(([size, w]) => ({ size: String(size), waist: [Number(w) - 2.5, Number(w) + 2.5] as [number, number] })),
    note: 'C&A da una cintura por talla de vaquero (W50 = 129 cm, W52 = 134 cm). El rango es el punto medio entre tallas. Largo: L30 = 77 cm, L32 = 82 cm de pierna. Los chándal van por letra: 3XL = cintura 125–131 cm. Si la ficha usa tallas en número: 64 = cintura 125 cm, 66 = 131 cm.',
  },
);

// JP1880 (10 dic 2026): tabla de su asesor de tallas («Größenberater»), publicada por la tienda RennerXXL (revisada el 17 nov 2026).
const JP_GUIDE = 'https://www.outdoor-renner.de/blog/jp1880-erfahrungen-herrenmode-in-grossen-groessen-aus-dem-hause-ulla-popken.html';
REAL_CHARTS.push(
  {
    brandId: 'jp1880', group: 'tops', title: 'JP1880 · partes de arriba y abrigos', sourceUrl: JP_GUIDE, derived: true,
    rows: [['XXL', 118, 125], ['3XL', 126, 133], ['4XL', 134, 141], ['5XL', 142, 149], ['6XL', 150, 157], ['7XL', 158, 165], ['8XL', 166, 173]]
      .map(([size, lo, hi]) => ({ size: String(size), chest: [Number(lo), Number(hi)] as [number, number] })),
    note: 'Pecho por talla según el asesor de tallas de JP1880 (3XL = 126–133, 4XL = 134–141 cm). La tienda que la publica avisa de que son medidas aproximadas.',
  },
  {
    brandId: 'jp1880', group: 'bottoms', title: 'JP1880 · pantalones (tallas de letra)', sourceUrl: JP_GUIDE, derived: true,
    rows: [['3XL', 116, 125], ['4XL', 126, 135], ['5XL', 136, 145], ['6XL', 146, 155]]
      .map(([size, lo, hi]) => ({ size: String(size), waist: [Number(lo), Number(hi)] as [number, number] })),
    note: 'Cintura de pantalón por talla de letra (4XL = 126–135 cm). Algunos pantalones van en números (52–72): mira la guía de la ficha.',
  },
);

// adidas calzado (7 dic 2026): guía oficial, largo del pie en cm por talla europea.
const ADIDAS_SHOES = 'https://www.adidas.es/on/demandware.store/Sites-adidas-ES-Site/es_ES/Page-Include?cid=size-chart-size-shoes';
REAL_CHARTS.push({
  brandId: 'adidas', group: 'shoes', title: 'adidas · calzado (EU)', sourceUrl: ADIDAS_SHOES, derived: true,
  rows: ([['40', 25.0, 25.5], ['40 2/3', 25.5, 25.75], ['41 1/3', 25.75, 26], ['42', 26, 26.5], ['42 2/3', 26.5, 27], ['43 1/3', 27, 27.5], ['44', 27.5, 28], ['44 2/3', 28, 28.5], ['45 1/3', 28.5, 28.75]] as [string, number, number][])
    .map(([size, lo, hi]) => ({ size, foot: [lo, hi] as [number, number] })),
  note: 'adidas da un largo de pie por talla (EU 44 = 28 cm, 43 1/3 = 27,5 cm…). Cada talla cubre desde la anterior hasta la suya. Usa tercios de talla.',
});

// Nike (21 nov 2026): guía oficial en pulgadas; 1 pulgada = 2,54 cm.
const NIKE_TOPS = 'https://www.nike.com/my/size-fit/mens-tops-alpha';
const NIKE_UNISEX = 'https://www.nike.com/es/size-fit/ropa-unisex-tallas-por-letras-basadas-en-hombre';
const inch = (a: number, b: number): [number, number] => [Math.round(a * 25.4) / 10, Math.round(b * 25.4) / 10];
REAL_CHARTS.push(
  {
    brandId: 'nike', group: 'tops', title: 'Nike · hombre · partes de arriba', sourceUrl: NIKE_TOPS, derived: true,
    rows: ([['XS', 31.5, 35, 25.5, 29], ['S', 35, 37.5, 29, 32], ['M', 37.5, 41, 32, 35], ['L', 41, 44, 35, 38], ['XL', 44, 48.5, 38, 43],
      ['XXL', 48.5, 53.5, 43, 47.5], ['3XL', 53.5, 58, 47.5, 52.5], ['4XL', 58, 63, 52.5, 57]] as [string, number, number, number, number][])
      .map(([size, c1, c2, w1, w2]) => ({ size, chest: inch(c1, c2), waist: inch(w1, w2) })),
    note: 'Guía oficial de Nike en pulgadas, pasada a cm. Nike también da la cadera; aquí usamos pecho y cintura, como en el resto de marcas para partes de arriba.',
  },
  {
    brandId: 'nike', group: 'bottoms', title: 'Nike · hombre · pantalones por letras', sourceUrl: NIKE_UNISEX, derived: true,
    rows: ([['XS', 25.5, 29], ['S', 29, 32], ['M', 32, 35], ['L', 35, 38], ['XL', 38, 43], ['XXL', 43, 47.5], ['3XL', 47.5, 52.5], ['4XL', 52.5, 57]] as [string, number, number][])
      .map(([size, a, b]) => ({ size, waist: inch(a, b) })),
    note: 'Guía oficial de Nike (tallas por letras basadas en las de hombre), cintura en pulgadas pasada a cm.',
  },
);

registerBrands(REAL_BRANDS, REAL_CHARTS);
