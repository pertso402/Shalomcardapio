// ─── PRODUCT CATALOG ───────────────────────────────────────────────────────

const CATALOG = {
  maisped: {
    label: '🔥 Mais Pedidos',
    items: [
      { id: 'mp1', emoji: '🍕', img: 'img_pizza.png', name: 'Pizza Mussarela Grande', desc: 'Mussarela derretida, molho artesanal — favorito do mês!', price: 49.90, type: 'pizza_quick', size: 'Grande', flavor: 'Mussarela', popular: true },
      { id: 'mp2', emoji: '🥤', img: 'img_acai.png',  name: 'Açaí 500ml Tradicional', desc: 'Açaí puro com granola e frutas', price: 16.99, type: 'acai_quick', ml: 500, flavor: 'Tradicional', popular: true },
      { id: 'mp3', emoji: '🥟', img: 'img_pastel.png',name: 'Pastel de Carne', desc: 'Carne moída temperada, massa crocante', price: 11.00, type: 'simple', popular: true },
    ]
  },
  pizza: {
    label: '🍕 Pizzas',
    items: [
      { id: 'pz1', emoji: '🍕', img: 'img_pizza.png', name: 'Mussarela', desc: 'Mussarela premium derretida com molho artesanal', type: 'pizza' },
      { id: 'pz2', emoji: '🍕', img: 'img_pizza.png', name: 'Calabresa', desc: 'Calabresa artesanal com cebola caramelizada', type: 'pizza' },
      { id: 'pz3', emoji: '🍕', img: 'img_pizza.png', name: 'Frango', desc: 'Frango desfiado temperado com catupiry', type: 'pizza' },
      { id: 'pz4', emoji: '🍕', img: 'img_pizza.png', name: 'Portuguesa', desc: 'Presunto, ovos, cebola, pimentão e azeitona', type: 'pizza' },
      { id: 'pz5', emoji: '🍕', img: 'img_pizza.png', name: 'Marguerita', desc: 'Tomate fresco, manjericão e mussarela de búfala', type: 'pizza' },
      { id: 'pz6', emoji: '🍕', img: 'img_pizza.png', name: '4 Queijos', desc: 'Mussarela, provolone, parmesão e catupiry', type: 'pizza' },
      { id: 'pz7', emoji: '🍕', img: 'img_pizza.png', name: 'Atum', desc: 'Atum selecionado com cebola e pimentão', type: 'pizza' },
    ]
  },
  acai: {
    label: '🥤 Açaí',
    items: [
      { id: 'ac1', emoji: '🥤', img: 'img_acai.png', name: 'Açaí Personalizado', desc: 'Monte seu açaí do jeitinho que você quiser!', type: 'acai', fromPrice: 9.99 },
    ]
  },
  pastel: {
    label: '🥟 Pastéis',
    items: [
      { id: 'pa1',  emoji: '🥟', img: 'img_pastel.png', name: 'Atum', price: 12.00, type: 'simple', desc: 'Atum com molho especial' },
      { id: 'pa2',  emoji: '🥟', img: 'img_pastel.png', name: 'Atum com Queijo', price: 13.00, type: 'simple', desc: 'Atum + queijo derretido' },
      { id: 'pa3',  emoji: '🥟', img: 'img_pastel.png', name: 'Atum c/ Cheddar ou Catupiry', price: 14.00, type: 'simple', desc: 'Atum com cheddar ou catupiry' },
      { id: 'pa4',  emoji: '🥟', img: 'img_pastel.png', name: 'Bacon', price: 11.00, type: 'simple', desc: 'Bacon crocante com tempero especial' },
      { id: 'pa5',  emoji: '🥟', img: 'img_pastel.png', name: 'Bacon com Queijo', price: 12.00, type: 'simple', desc: 'Bacon + queijo derretido' },
      { id: 'pa6',  emoji: '🥟', img: 'img_pastel.png', name: 'Bacon c/ Cheddar ou Catupiry', price: 13.00, type: 'simple', desc: 'Bacon com cheddar ou catupiry' },
      { id: 'pa7',  emoji: '🥟', img: 'img_pastel.png', name: 'Carne', price: 11.00, type: 'simple', desc: 'Carne moída temperada artesanalmente' },
      { id: 'pa8',  emoji: '🥟', img: 'img_pastel.png', name: 'Carne com Queijo', price: 12.00, type: 'simple', desc: 'Carne + queijo derretido' },
      { id: 'pa9',  emoji: '🥟', img: 'img_pastel.png', name: 'Carne c/ Cheddar ou Catupiry', price: 14.00, type: 'simple', desc: 'Carne com cheddar ou catupiry' },
      { id: 'pa10', emoji: '🥟', img: 'img_pastel.png', name: 'Carne Seca', price: 14.00, type: 'simple', desc: 'Carne seca artesanal desfiada' },
      { id: 'pa11', emoji: '🥟', img: 'img_pastel.png', name: 'Carne Seca com Queijo', price: 15.00, type: 'simple', desc: 'Carne seca + queijo derretido' },
      { id: 'pa12', emoji: '🥟', img: 'img_pastel.png', name: 'Carne Seca c/ Cheddar ou Catupiry', price: 16.00, type: 'simple', desc: 'Carne seca com cheddar ou catupiry' },
      { id: 'pa13', emoji: '🥟', img: 'img_pastel.png', name: 'Carne do Sol', price: 14.00, type: 'simple', desc: 'Carne do sol com manteiga de garrafa' },
      { id: 'pa14', emoji: '🥟', img: 'img_pastel.png', name: 'Carne do Sol com Queijo', price: 15.00, type: 'simple', desc: 'Carne do sol + queijo derretido' },
      { id: 'pa15', emoji: '🥟', img: 'img_pastel.png', name: 'Carne do Sol c/ Cheddar ou Catupiry', price: 16.00, type: 'simple', desc: 'Carne do sol com cheddar ou catupiry' },
      { id: 'pa16', emoji: '🥟', img: 'img_pastel.png', name: 'Camarão', price: 13.00, type: 'simple', desc: 'Camarão ao alho e óleo' },
      { id: 'pa17', emoji: '🥟', img: 'img_pastel.png', name: 'Camarão com Queijo', price: 14.00, type: 'simple', desc: 'Camarão + queijo derretido' },
      { id: 'pa18', emoji: '🥟', img: 'img_pastel.png', name: 'Calabresa c/ Cheddar ou Catupiry', price: 15.00, type: 'simple', desc: 'Calabresa com cheddar ou catupiry' },
      { id: 'pa19', emoji: '🥟', img: 'img_pastel.png', name: 'Frango', price: 11.00, type: 'simple', desc: 'Frango desfiado temperado' },
    ]
  },
  bebidas: {
    label: '🥤 Bebidas',
    items: [
      { id: 'beb1', emoji: '🥤', name: 'Refrigerante Lata 350ml', price: 5.00, type: 'simple', desc: 'Coca-Cola, Pepsi, Guaraná ou Sprite' },
      { id: 'beb2', emoji: '🧃', name: 'Suco Natural 500ml', price: 8.00, type: 'simple', desc: 'Laranja, limão, maracujá ou goiaba' },
      { id: 'beb3', emoji: '💧', name: 'Água Mineral 500ml', price: 3.00, type: 'simple', desc: 'Com ou sem gás' },
      { id: 'beb4', emoji: '🍺', name: 'Cerveja Long Neck 330ml', price: 7.00, type: 'simple', desc: 'Heineken, Budweiser ou Brahma' },
      { id: 'beb5', emoji: '🥛', name: 'Milk Shake 400ml', price: 14.00, type: 'simple', desc: 'Chocolate, morango, baunilha ou Ovomaltine' },
    ]
  }
};

const PIZZA_SIZES = [
  { label: 'Médio', price: 39.90 },
  { label: 'Grande', price: 49.90 },
];

const PIZZA_BORDERS = [
  { id: 'none', label: 'Sem borda', price: 0 },
  { id: 'cheddar', label: 'Borda Cheddar', price: 5.00 },
  { id: 'catupiry', label: 'Borda Catupiry', price: 5.00 },
];

const ACAI_SIZES = [
  { ml: 200, price: 9.99 },
  { ml: 300, price: 12.99 },
  { ml: 400, price: 14.99 },
  { ml: 500, price: 16.99 },
];

const ACAI_FLAVORS = ['Tradicional', 'Açaí com Ninho', 'Açaí com Banana', 'Açaí com Cupuaçu', 'Açaí com Morango'];

const ACAI_CALDAS = [
  'Creme de Cupuaçu',
  'Creme de chocolate com avelã',
  'Calda de Ninho',
];

const ACAI_ACOMP = [
  { name: 'Leite condensado', price: 2.00 },
  { name: 'Morango', price: 2.00 },
  { name: 'Banana', price: 2.00 },
  { name: 'Granola', price: 2.00 },
  { name: 'Paçoca', price: 2.00 },
  { name: 'Nutella', price: 3.00 },
  { name: 'Calda de chocolate', price: 2.00 },
  { name: 'Jujuba', price: 2.00 },
  { name: 'Calda de morango', price: 2.00 },
];

const DELIVERY_FEE = 7.00;
