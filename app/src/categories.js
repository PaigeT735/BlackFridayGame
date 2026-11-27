// Maps what someone types to the kind of shop that usually sells it.
// OpenStreetMap only knows shop types, not stock, so this is a best guess.

export const SHOP_GROUPS = {
  electronics: ['electronics', 'mobile_phone', 'computer', 'appliance', 'hifi', 'video_games'],
  homeware: ['furniture', 'interior_decoration', 'houseware', 'kitchen', 'bed', 'lighting'],
  watches: ['watches', 'watchmaker', 'jewelry', 'jewellery', 'clockmaker'],
  clothes: ['clothes', 'fashion', 'boutique', 'fabric', 'sewing'],
  shoes: ['shoes'],
  sports: ['sports', 'outdoor'],
  beauty: ['cosmetics', 'perfumery', 'beauty', 'chemist'],
  toys: ['toys', 'games', 'video_games'],
  books: ['books', 'stationery'],
  gift: ['gift', 'souvenir', 'variety_store'],
  supermarket: ['supermarket', 'convenience', 'greengrocer'],
  bakery: ['bakery', 'pastry'],
  cafe: ['coffee'],
  florist: ['florist', 'garden_centre'],
  hardware: ['hardware', 'doityourself', 'paint'],
  bicycle: ['bicycle'],
  butcher: ['butcher'],
  optician: ['optician'],
  antiques: ['antiques', 'second_hand', 'charity'],
};

export const CATEGORY_LABELS = {
  all: 'All shops',
  electronics: 'Electronics',
  homeware: 'Homeware',
  watches: 'Watches & jewellery',
  clothes: 'Clothes',
  shoes: 'Shoes',
  sports: 'Sports',
  beauty: 'Beauty',
  toys: 'Toys & games',
  books: 'Books',
  gift: 'Gifts',
  supermarket: 'Groceries',
  bakery: 'Bakery',
  cafe: 'Cafés',
  florist: 'Flowers & plants',
  hardware: 'Hardware',
  bicycle: 'Bikes',
  butcher: 'Butcher',
  optician: 'Optician',
  antiques: 'Vintage & second-hand',
};

export const CATEGORIES = ['all', ...Object.keys(SHOP_GROUPS)];

// Checked in order, so more specific matches come first.
const KEYWORDS = [
  ['watches', /\b(smart ?watch(es)?|watch(es)?|watchmaker|clocks?|rings?|necklaces?|earrings?|bracelets?|jewell?e?ry|reloje?s?|joyas?)\b/],
  ['electronics', /\b(phones?|iphone|android|smartphones?|laptops?|computers?|pc|macbook|tablets?|ipad|headphones?|earbuds?|earphones?|airpods|speakers?|tvs?|televisions?|cameras?|chargers?|cables?|power ?banks?|consoles?|playstation|ps5|xbox|monitors?|keyboards?|electronics|móvil|teléfono|portátil|auriculares)\b/],
  ['toys', /\b(toys?|lego|board ?games?|puzzles?|dolls?|teddy|juguetes?)\b/],
  ['shoes', /\b(shoes?|trainers?|sneakers?|boots?|heels|sandals?|footwear|runners|zapatos|zapatillas|calzado)\b/],
  ['sports', /\b(sports?|football|soccer|rugby|gaa|hurley|gym|yoga|tennis|golf|hiking|camping|deportes?)\b/],
  ['clothes', /\b(clothes|clothing|shirts?|t-?shirts?|jeans|jackets?|coats?|dress(es)?|hoodies?|jumpers?|sweaters?|scarf|scarves|hats?|ropa|camisas?|pantalones|vestidos?)\b/],
  ['beauty', /\b(makeup|make-up|skincare|skin ?care|perfume|fragrance|lipstick|moisturi[sz]er|shampoo|cosmetics?|maquillaje|perfumes?)\b/],
  ['homeware', /\b(tables?|desks?|chairs?|sofas?|couch|furniture|lamps?|beds?|mattress(es)?|rugs?|cushions?|mugs?|plates?|kettles?|frying ?pans?|saucepans?|kitchen|mesas?|escritorios?|sillas?|muebles)\b/],
  ['books', /\b(books?|novels?|comics?|notebooks?|stationery|pens?|libros?|cuadernos?)\b/],
  ['gift', /\b(gifts?|souvenirs?|presents?|candles?|cards?|regalos?)\b/],
  ['supermarket', /\b(groceries|grocery|supermarket|milk|food|snacks?|fruit|vegetables|comida|supermercado)\b/],
  ['bakery', /\b(bread|bakery|cakes?|pastr(y|ies)|croissants?|pan|panadería|pasteles?)\b/],
  ['cafe', /\b(cafe|café|coffee|espresso|latte|tea)\b/],
  ['florist', /\b(flowers?|florist|bouquets?|plants?|flores|florista)\b/],
  ['hardware', /\b(hardware|tools?|drill|paint|screws?|ferretería|herramientas)\b/],
  ['bicycle', /\b(bicycles?|bikes?|helmets?|bici|bicicletas?)\b/],
  ['butcher', /\b(butcher|meat|steak|sausages?|carnicería|carne)\b/],
  ['optician', /\b(glasses|optician|eyeglasses|sunglasses|contact lenses|gafas|óptica)\b/],
  ['antiques', /\b(antiques?|vintage|second[- ]hand|charity shop|antigüedad(es)?)\b/],
];

export function categoryForSearch(term = '') {
  const q = String(term).toLocaleLowerCase();
  for (const [kind, re] of KEYWORDS) if (re.test(q)) return kind;
  return 'all';
}

export function categoryOfTag(tag) {
  for (const [kind, tags] of Object.entries(SHOP_GROUPS)) if (tags.includes(tag)) return kind;
  return tag;
}

export function labelFor(category = 'shop') {
  if (CATEGORY_LABELS[category]) return CATEGORY_LABELS[category];
  const x = String(category).replaceAll('_', ' ');
  return x.charAt(0).toUpperCase() + x.slice(1);
}
