import { Product, User, Wallet, CartItem } from '../types';

// Use the Vercel backend URL as the default
const DEFAULT_API_URL = 'https://tokenpay-vercel.vercel.app';

// Manage local storage settings to toggle demo mode if CORS or backend is down
export const getApiUrl = () => {
  return localStorage.getItem('tokenpay_api_url') || DEFAULT_API_URL;
};

export const setApiUrl = (url: string) => {
  localStorage.setItem('tokenpay_api_url', url);
};

export const isDemoModeActive = () => {
  const mode = localStorage.getItem('tokenpay_demo_mode');
  return mode === 'true'; // Default is FALSE (try live first)
};

export const setDemoMode = (active: boolean) => {
  localStorage.setItem('tokenpay_demo_mode', String(active));
};

// Local storage mocks in case of live server failure or explicitly selected Sandbox Mode
const MOCK_PRODUCTS_KEY = 'tokenpay_mock_products';
const MOCK_WALLETS_KEY = 'tokenpay_mock_wallets';
const MOCK_USERS_KEY = 'tokenpay_mock_users';
const MOCK_TRANSACTIONS_KEY = 'tokenpay_mock_transactions';

export function getProductEmoji(name: string, category: string): string {
  const n = name.trim().toLowerCase();
  const c = category.trim().toLowerCase();
  
  // High-priority exact or partial matches
  // Fruits
  if (n.includes('apple')) return '🍎';
  if (n.includes('banana')) return '🍌';
  if (n.includes('orange') || n.includes('clementine') || n.includes('mandarin') || n.includes('citrus')) return '🍊';
  if (n.includes('strawberry') || n.includes('berries') || n.includes('raspberry') || n.includes('blackberry') || n.includes('berry')) return '🍓';
  if (n.includes('grape')) return '🍇';
  if (n.includes('peach') || n.includes('apricot') || n.includes('nectarine')) return '🍑';
  if (n.includes('pineapple')) return '🍍';
  if (n.includes('watermelon')) return '🍉';
  if (n.includes('melon') || n.includes('cantaloupe')) return '🍈';
  if (n.includes('pear')) return '🍐';
  if (n.includes('cherry') || n.includes('cherries')) return '🍒';
  if (n.includes('lemon') || n.includes('lime')) return '🍋';
  if (n.includes('mango')) return '🥭';
  if (n.includes('kiwi')) return '🥝';
  if (n.includes('blueberry') || n.includes('blueberries')) return '🫐';
  if (n.includes('coconut')) return '🥥';
  if (n.includes('olive')) return '🫒';
  if (n.includes('fig') || n.includes('date') || n.includes('plum')) return '🍇';
  
  // Vegetables
  if (n.includes('tomato')) return '🍅';
  if (n.includes('potato') || n.includes('yam')) return '🥔';
  if (n.includes('carrot')) return '🥕';
  if (n.includes('onion') || n.includes('leek') || n.includes('shallot')) return '🧅';
  if (n.includes('garlic')) return '🧄';
  if (n.includes('spinach') || n.includes('arugula') || n.includes('salad') || n.includes('lettuce') || n.includes('greens') || n.includes('kale') || n.includes('chard')) return '🥬';
  if (n.includes('broccoli') || n.includes('cabbage') || n.includes('cauliflower') || n.includes('brussels')) return '🥦';
  if (n.includes('avocado')) return '🥑';
  if (n.includes('cucumber') || n.includes('zucchini')) return '🥒';
  if (n.includes('corn') || n.includes('maize')) return '🌽';
  if (n.includes('pepper') || n.includes('chili') || n.includes('chilli') || n.includes('paprika') || n.includes('jalapeno')) return '🌶️';
  if (n.includes('mushroom')) return '🍄';
  if (n.includes('eggplant') || n.includes('aubergine')) return '🍆';
  if (n.includes('peanut') || n.includes('almond') || n.includes('cashew') || n.includes('walnut') || n.includes('chestnut') || n.includes('nut') || n.includes('nuts')) return '🥜';
  if (n.includes('bean') || n.includes('beans') || n.includes('lentil') || n.includes('peas') || n.includes('chickpea')) return '🫘';
  
  // Dairy & Grocery essentials
  if (n.includes('milk') || n.includes('shake') || n.includes('creamer') || n.includes('half and half')) return '🥛';
  if (n.includes('cheese') || n.includes('cheddar') || n.includes('mozzarella') || n.includes('parm') || n.includes('gouda') || n.includes('feta')) return '🧀';
  if (n.includes('butter') || n.includes('margarine')) return '🧈';
  if (n.includes('yogurt') || n.includes('yoghurt')) return '🥣';
  if (n.includes('egg') || n.includes('eggs')) return '🥚';
  if (n.includes('honey')) return '🍯';
  if (n.includes('jam') || n.includes('jelly') || n.includes('spread') || n.includes('marmalade')) return '🍯';
  if (n.includes('sauce') || n.includes('ketchup') || n.includes('mustard') || n.includes('mayo') || n.includes('dressing')) return '🥫';
  
  // Bakery
  if (n.includes('bread') || n.includes('loaf') || n.includes('toast') || n.includes('wheat') || n.includes('sourdough')) return '🍞';
  if (n.includes('croissant')) return '🥐';
  if (n.includes('bagel')) return '🥯';
  if (n.includes('bun') || n.includes('roll') || n.includes('baguette') || n.includes('breadstick')) return '🥖';
  if (n.includes('cake') || n.includes('cupcake') || n.includes('pie') || n.includes('birthday') || n.includes('tart')) return '🍰';
  if (n.includes('cookie') || n.includes('biscuit') || n.includes('cookies')) return '🍪';
  if (n.includes('muffin') || n.includes('pastry') || n.includes('pastries') || n.includes('donut') || n.includes('doughnut')) return '🍩';
  if (n.includes('waffle') || n.includes('pancake')) return '🧇';
  if (n.includes('pretzel')) return '🥨';
  
  // Meat, Seafood, Fine Foods
  if (n.includes('beef') || n.includes('meat') || n.includes('steak') || n.includes('mince') || n.includes('mutton') || n.includes('lamb')) return '🥩';
  if (n.includes('pork') || n.includes('bacon') || n.includes('ham')) return '🥓';
  if (n.includes('chicken') || n.includes('poultry') || n.includes('turkey') || n.includes('wing') || n.includes('drumstick') || n.includes('duck')) return '🍗';
  if (n.includes('sausage') || n.includes('hot dog') || n.includes('pepperoni') || n.includes('salami')) return '🌭';
  if (n.includes('fish') || n.includes('seafood') || n.includes('salmon') || n.includes('tuna') || n.includes('shrimp') || n.includes('crab') || n.includes('lobster') || n.includes('oyster') || n.includes('prawn')) return '🐟';
  if (n.includes('taco')) return '🌮';
  if (n.includes('burrito') || n.includes('wrap')) return '🌯';
  if (n.includes('pizza')) return '🍕';
  if (n.includes('hamburger') || n.includes('burger')) return '🍔';
  if (n.includes('fries') || n.includes('french fries') || n.includes('chip') || n.includes('chips')) return '🍟';
  if (n.includes('sandwich') || n.includes('panini') || n.includes('toastie')) return '🥪';
  if (n.includes('pasta') || n.includes('spaghetti') || n.includes('noodle') || n.includes('noodles') || n.includes('macaroni') || n.includes('ramen')) return '🍝';
  if (n.includes('rice') || n.includes('biryani') || n.includes('risotto') || n.includes('pilaf')) return '🍚';
  if (n.includes('sushi')) return '🍣';
  if (n.includes('soup') || n.includes('stew') || n.includes('ramen') || n.includes('broth')) return '🥣';
  if (n.includes('popcorn')) return '🍿';
  if (n.includes('dumpling') || n.includes('dim sum')) return '🥟';
  
  // Beverages
  if (n.includes('beer') || n.includes('ale') || n.includes('lager') || n.includes('stout') || n.includes('cider') || n.includes('brew')) return '🍺';
  if (n.includes('wine') || n.includes('champagne') || n.includes('prosecco') || n.includes('chardonnay') || n.includes('cabernet')) return '🍷';
  if (n.includes('juice') || n.includes('smoothie')) return '🥤';
  if (n.includes('soda') || n.includes('coke') || n.includes('pepsi') || n.includes('sprite') || n.includes('fanta') || n.includes('drink') || n.includes('beverage') || n.includes('tonic')) return '🥤';
  if (n.includes('coffee') || n.includes('espresso') || n.includes('latte') || n.includes('cappuccino') || n.includes('macchiato') || n.includes('mocha') || n.includes('starbucks')) return '☕';
  if (n.includes('tea') || n.includes('matcha') || n.includes('oolong') || n.includes('chai') || n.includes('boba')) return '🍵';
  if (n.includes('water') || n.includes('bottled') || n.includes('perrier') || n.includes('evian') || n.includes('mineral')) return '💧';
  
  // Tech & Electronics
  if (n.includes('phone') || n.includes('iphone') || n.includes('samsung') || n.includes('android') || n.includes('smartphone') || n.includes('mobile')) return '📱';
  if (n.includes('computer') || n.includes('laptop') || n.includes('macbook') || n.includes('pc') || n.includes('desktop')) return '💻';
  if (n.includes('keyboard')) return '⌨️';
  if (n.includes('mouse') || n.includes('pointer')) return '🖱️';
  if (n.includes('printer') || n.includes('copier')) return '🖨️';
  if (n.includes('camera') || n.includes('dslr') || n.includes('webcam')) return '📷';
  if (n.includes('tv') || n.includes('television') || n.includes('display') || n.includes('screen') || n.includes('monitor')) return '📺';
  if (n.includes('watch') || n.includes('smartwatch') || n.includes('fitbit') || n.includes('apple watch')) return '⌚';
  if (n.includes('clock') || n.includes('alarm') || n.includes('timer')) return '⏰';
  if (n.includes('headphones') || n.includes('headset') || n.includes('earphones') || n.includes('earpods') || n.includes('airpods') || n.includes('buds')) return '🎧';
  if (n.includes('speaker') || n.includes('soundbar') || n.includes('bluetooth speaker')) return '🔊';
  if (n.includes('mic') || n.includes('microphone')) return '🎤';
  if (n.includes('battery') || n.includes('powerbank') || n.includes('batteries')) return '🔋';
  if (n.includes('cable') || n.includes('wire') || n.includes('charger') || n.includes('usb') || n.includes('adapter')) return '🔌';
  if (n.includes('game') || n.includes('console') || n.includes('playstation') || n.includes('xbox') || n.includes('nintendo') || n.includes('joystick') || n.includes('controller') || n.includes('ps5')) return '🎮';
  if (n.includes('headset') || n.includes('vr') || n.includes('oculus') || n.includes('vision pro')) return '🥽';
  
  // Apparel, Fashion & Wearables
  if (n.includes('shirt') || n.includes('tshirt') || n.includes('tee') || n.includes('polo') || n.includes('top') || n.includes('blouse') || n.includes('jersey')) return '👕';
  if (n.includes('pants') || n.includes('jeans') || n.includes('trousers') || n.includes('shorts') || n.includes('leggings') || n.includes('sweatpants')) return '👖';
  if (n.includes('dress') || n.includes('gown') || n.includes('prom')) return '👗';
  if (n.includes('skirt')) return '👗';
  if (n.includes('jacket') || n.includes('coat') || n.includes('hoodie') || n.includes('sweater') || n.includes('cardigan') || n.includes('blazer') || n.includes('windbreaker')) return '🧥';
  if (n.includes('shoe') || n.includes('sneaker') || n.includes('sneakers') || n.includes('boot') || n.includes('boots') || n.includes('heel') || n.includes('heels') || n.includes('footwear') || n.includes('sandal') || n.includes('sandals')) return '👟';
  if (n.includes('sock') || n.includes('socks')) return '🧦';
  if (n.includes('hat') || n.includes('cap') || n.includes('beanie') || n.includes('fedora') || n.includes('bucket hat')) return '🧢';
  if (n.includes('glasses') || n.includes('sunglasses') || n.includes('specs') || n.includes('spectacles')) return '🕶️';
  if (n.includes('bag') || n.includes('backpack') || n.includes('purse') || n.includes('handbag') || n.includes('tote') || n.includes('suitcase') || n.includes('duffel')) return '🎒';
  if (n.includes('ring') || n.includes('jewelry') || n.includes('necklace') || n.includes('bracelet') || n.includes('earring') || n.includes('earrings') || n.includes('diamond')) return '💍';
  if (n.includes('umbrella') || n.includes('parasol')) return '🌂';
  
  // Personal Care, Cosmetics & Medical
  if (n.includes('perfume') || n.includes('cologne') || n.includes('scent') || n.includes('fragrance')) return '🧴';
  if (n.includes('lotion') || n.includes('cream') || n.includes('moisturizer') || n.includes('sunscreen') || n.includes('shampoo') || n.includes('conditioner') || n.includes('wash') || n.includes('serum')) return '🧴';
  if (n.includes('lipstick') || n.includes('makeup') || n.includes('foundation') || n.includes('mascara') || n.includes('concealer') || n.includes('primer')) return '💄';
  if (n.includes('comb') || n.includes('brush') || n.includes('hairbrush')) return '🪮';
  if (n.includes('razor') || n.includes('shaver') || n.includes('blade')) return '🪒';
  if (n.includes('pill') || n.includes('medicine') || n.includes('tablet') || n.includes('vitamin') || n.includes('capsule')) return '💊';
  if (n.includes('bandage') || n.includes('bandaid') || n.includes('band-aid') || n.includes('plaster')) return '🩹';
  if (n.includes('soap') || n.includes('handwash') || n.includes('bath')) return '🧼';
  
  // Home, Kitchen, Utility & Cleaning
  if (n.includes('toilet') || n.includes('tissue') || n.includes('toilet paper') || n.includes('wipe') || n.includes('wipes')) return '🧻';
  if (n.includes('sponge') || n.includes('dish soap')) return '🧽';
  if (n.includes('brush') || n.includes('broom') || n.includes('duster')) return '🧹';
  if (n.includes('bucket') || n.includes('pail')) return '🪣';
  if (n.includes('towel') || n.includes('bath towel') || n.includes('washcloth')) return '🛀';
  if (n.includes('key') || n.includes('passkey')) return '🔑';
  if (n.includes('lock') || n.includes('latch') || n.includes('padlock')) return '🔒';
  if (n.includes('candle') || n.includes('wax')) return '🕯️';
  if (n.includes('box') || n.includes('carton') || n.includes('crate') || n.includes('container')) return '📦';
  if (n.includes('scissors') || n.includes('shears')) return '✂️';
  if (n.includes('mirror')) return '🪞';
  if (n.includes('lamp') || n.includes('light') || n.includes('bulb') || n.includes('led')) return '💡';
  if (n.includes('fan') || n.includes('cooler') || n.includes('ac')) return '🌀';
  if (n.includes('rug') || n.includes('carpet') || n.includes('mat')) return '🧶';
  
  // Sports, Fitness & Leisure
  if (n.includes('ball') || n.includes('soccer') || n.includes('football') || n.includes('basketball') || n.includes('tennis') || n.includes('baseball') || n.includes('golf')) return '⚽';
  if (n.includes('weight') || n.includes('dumbbell') || n.includes('barbell') || n.includes('kettlebell') || n.includes('gym') || n.includes('training') || n.includes('workout') || n.includes('pullup')) return '🏋️';
  if (n.includes('bike') || n.includes('bicycle') || n.includes('cycling')) return '🚲';
  if (n.includes('skateboard') || n.includes('scooter')) return '🛹';
  if (n.includes('running') || n.includes('shoes') || n.includes('jogging')) return '🏃';
  if (n.includes('swim') || n.includes('swimming') || n.includes('swimsuit') || n.includes('goggles')) return '🏊';
  if (n.includes('yoga') || n.includes('mat') || n.includes('meditation')) return '🧘';
  if (n.includes('trophy') || n.includes('cup') || n.includes('medal') || n.includes('award')) return '🏆';
  
  // Tools & Hardware
  if (n.includes('hammer') || n.includes('mallet')) return '🔨';
  if (n.includes('wrench') || n.includes('spanner') || n.includes('plier') || n.includes('pliers')) return '🔧';
  if (n.includes('screwdriver') || n.includes('driver')) return '🪛';
  if (n.includes('drill') || n.includes('impact')) return '⚙️';
  if (n.includes('saw') || n.includes('blade')) return '🪚';
  if (n.includes('tape measure') || n.includes('measure') || n.includes('ruler')) return '📏';
  if (n.includes('ladder') || n.includes('stepstool')) return '🪜';
  
  // Stationery, Books & Education
  if (n.includes('book') || n.includes('novel') || n.includes('textbook') || n.includes('journal') || n.includes('paperback') || n.includes('hardcover')) return '📖';
  if (n.includes('pen') || n.includes('pencil') || n.includes('marker') || n.includes('highlighter') || n.includes('crayon') || n.includes('chalk')) return '✏️';
  if (n.includes('paper') || n.includes('sheet') || n.includes('notepad') || n.includes('memo') || n.includes('pad')) return '📄';
  if (n.includes('folder') || n.includes('binder') || n.includes('file')) return '📁';
  if (n.includes('envelope') || n.includes('letter') || n.includes('mail')) return '✉️';
  if (n.includes('clip') || n.includes('paperclip') || n.includes('stapler') || n.includes('tack')) return '📎';
  
  // Toys, Games & Arts
  if (n.includes('toy') || n.includes('doll') || n.includes('lego') || n.includes('bear') || n.includes('teddy')) return '🧸';
  if (n.includes('card') || n.includes('cards') || n.includes('poker') || n.includes('deck')) return '🃏';
  if (n.includes('dice') || n.includes('die')) return '🎲';
  if (n.includes('paint') || n.includes('art') || n.includes('brush') || n.includes('canvas') || n.includes('palette')) return '🎨';
  if (n.includes('music') || n.includes('guitar') || n.includes('piano') || n.includes('violin') || n.includes('ukulele') || n.includes('flute') || n.includes('drum')) return '🎸';
  
  // Plants, Flowers & Nature
  if (n.includes('rose') || n.includes('daisy') || n.includes('tulip') || n.includes('sunflower') || n.includes('lily') || n.includes('flower') || n.includes('bouquet') || n.includes('orchid')) return '🌸';
  if (n.includes('leaf') || n.includes('plant') || n.includes('tree') || n.includes('herb') || n.includes('grass') || n.includes('fern') || n.includes('cactus') || n.includes('succulent')) return '🌱';
  if (n.includes('seed') || n.includes('seeds')) return '🌱';
  if (n.includes('stone') || n.includes('rock') || n.includes('pebble')) return '🪨';
  if (n.includes('sun') || n.includes('sunny')) return '☀️';
  if (n.includes('star') || n.includes('glow')) return '⭐';
  if (n.includes('moon') || n.includes('night')) return '🌙';
  if (n.includes('globe') || n.includes('earth') || n.includes('world') || n.includes('map')) return '🌐';
  
  // Auto & Transportation
  if (n.includes('car') || n.includes('auto') || n.includes('vehicle') || n.includes('sedan') || n.includes('suv')) return '🚗';
  if (n.includes('truck') || n.includes('lorry')) return '🚚';
  if (n.includes('van') || n.includes('minivan')) return '🚐';
  if (n.includes('bus') || n.includes('coach')) return '🚌';
  if (n.includes('taxi') || n.includes('cab')) return '🚕';
  if (n.includes('plane') || n.includes('airplane') || n.includes('flight')) return '✈️';
  if (n.includes('boat') || n.includes('ship') || n.includes('yacht') || n.includes('ferry')) return '🚢';
  if (n.includes('train') || n.includes('metro') || n.includes('subway')) return '🚂';
  if (n.includes('gas') || n.includes('fuel') || n.includes('oil') || n.includes('petrol') || n.includes('diesel')) return '⛽';
  
  // Category fallback
  if (c === 'fruits' || c === 'fruit') return '🍎';
  if (c === 'vegetables' || c === 'vegetable' || c === 'greens' || c === 'veggies') return '🥦';
  if (c === 'dairy') return '🥛';
  if (c === 'bakery' || c === 'baking') return '🍞';
  if (c === 'meat' || c === 'poultry') return '🥩';
  if (c === 'beverages' || c === 'beverage' || c === 'drinks' || c === 'drink') return '🥤';
  if (c === 'electronics' || c === 'tech' || c === 'gadgets' || c === 'devices') return '💻';
  if (c === 'clothing' || c === 'apparel' || c === 'fashion' || c === 'wearable') return '👕';
  if (c === 'household' || c === 'home' || c === 'cleaning' || c === 'kitchen') return '🧹';
  if (c === 'personal care' || c === 'cosmetics' || c === 'medical' || c === 'health') return '🧴';
  if (c === 'sports' || c === 'fitness' || c === 'recreation') return '⚽';
  if (c === 'tools' || c === 'hardware') return '🔧';
  if (c === 'books' || c === 'stationery' || c === 'education') return '📖';
  if (c === 'toys' || c === 'hobbies' || c === 'games') return '🧸';
  if (c === 'plants' || c === 'garden' || c === 'flowers') return '🌸';
  if (c === 'automotive' || c === 'transport' || c === 'travel') return '🚗';

  return '📦';
}

export function generateProductId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 10; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return 'PROD_' + result;
}

const INITIAL_MOCK_PRODUCTS: Product[] = [];

export const getLocalProducts = (): Product[] => {
  const stored = localStorage.getItem(MOCK_PRODUCTS_KEY);
  let list: Product[] = [];
  if (!stored) {
    list = INITIAL_MOCK_PRODUCTS;
    localStorage.setItem(MOCK_PRODUCTS_KEY, JSON.stringify(INITIAL_MOCK_PRODUCTS));
  } else {
    try {
      list = JSON.parse(stored);
    } catch {
      list = INITIAL_MOCK_PRODUCTS;
    }
  }

  // Ensure and upgrade properties for any older saved items
  let changed = false;
  const upgraded = list.map(p => {
    let itemChanged = false;
    const isUrl = p.imageUrl && (p.imageUrl.startsWith('http') || p.imageUrl.startsWith('/'));
    const isMissing = !p.imageUrl;
    let newImg = p.imageUrl;
    if (isUrl || isMissing) {
      newImg = getProductEmoji(p.name || p.productName || '', p.category);
      itemChanged = true;
    }
    
    const productIdVal = p.productId || p.id || generateProductId();
    const vendorIdVal = p.vendorId || 'VENDOR_user123';
    const productNameVal = p.productName || p.name || 'Unnamed Product';
    const storeLocationVal = p.storeLocation || p.location || 'Lusaka Central';
    const descriptionVal = p.description || p.overview || '';
    
    const disc = getDiscountDetails(p.expiryDate);
    const calculatedDiscountedPrice = parseFloat((p.originalPrice * (1 - disc.discount)).toFixed(2));
    
    if (
      !p.productId || 
      !p.vendorId || 
      !p.productName || 
      !p.storeLocation || 
      p.discountedPrice !== calculatedDiscountedPrice || 
      itemChanged
    ) {
      changed = true;
      return {
        ...p,
        id: productIdVal,
        productId: productIdVal,
        vendorId: vendorIdVal,
        productName: productNameVal,
        name: productNameVal,
        discountedPrice: calculatedDiscountedPrice,
        storeLocation: storeLocationVal,
        location: storeLocationVal,
        description: descriptionVal,
        overview: descriptionVal,
        imageUrl: newImg
      } as Product;
    }
    return p;
  });

  if (changed) {
    localStorage.setItem(MOCK_PRODUCTS_KEY, JSON.stringify(upgraded));
  }
  return upgraded;
};

export const saveLocalProduct = (product: Product): Product => {
  // Ensure we store emojis instead of URLs or empty strings
  if (!product.imageUrl || product.imageUrl.startsWith('http') || product.imageUrl.startsWith('/')) {
    product.imageUrl = getProductEmoji(product.name || product.productName || '', product.category);
  }

  const productIdVal = product.productId || product.id || generateProductId();
  const vendorIdVal = product.vendorId || 'VENDOR_user123';
  const productNameVal = product.productName || product.name || 'Unnamed Product';
  const storeLocationVal = product.storeLocation || product.location || 'Lusaka Central';
  const descriptionVal = product.description || product.overview || '';

  const disc = getDiscountDetails(product.expiryDate);
  const calculatedDiscountedPrice = parseFloat((product.originalPrice * (1 - disc.discount)).toFixed(2));

  const finalProd: Product = {
    ...product,
    id: productIdVal,
    productId: productIdVal,
    vendorId: vendorIdVal,
    productName: productNameVal,
    name: productNameVal,
    discountedPrice: calculatedDiscountedPrice,
    storeLocation: storeLocationVal,
    location: storeLocationVal,
    description: descriptionVal,
    overview: descriptionVal,
    createdAt: product.createdAt || new Date().toISOString()
  };

  const products = getLocalProducts();
  const index = products.findIndex(p => p.id === finalProd.id || p.productId === finalProd.productId);
  if (index >= 0) {
    products[index] = finalProd;
  } else {
    products.push(finalProd);
  }
  localStorage.setItem(MOCK_PRODUCTS_KEY, JSON.stringify(products));
  return finalProd;
};

export const deleteLocalProduct = (id: string) => {
  const products = getLocalProducts();
  const filtered = products.filter(p => p.id !== id);
  localStorage.setItem(MOCK_PRODUCTS_KEY, JSON.stringify(filtered));
};

export const getLocalWallet = (userId: string): Wallet => {
  const wallets = JSON.parse(localStorage.getItem(MOCK_WALLETS_KEY) || '{}');
  if (!wallets[userId]) {
    wallets[userId] = { userId, balance: 0.0, tokenPoints: 0 };
    localStorage.setItem(MOCK_WALLETS_KEY, JSON.stringify(wallets));
  }
  return wallets[userId];
};

export const saveLocalWallet = (wallet: Wallet) => {
  const wallets = JSON.parse(localStorage.getItem(MOCK_WALLETS_KEY) || '{}');
  wallets[wallet.userId] = wallet;
  localStorage.setItem(MOCK_WALLETS_KEY, JSON.stringify(wallets));
};

export const getLocalTransactions = (userId: string): any[] => {
  const allTx = JSON.parse(localStorage.getItem(MOCK_TRANSACTIONS_KEY) || '[]');
  // Filter for this user's transaction list
  const userTx = allTx.filter((tx: any) => tx.userId === userId);
  return userTx;
};

export const addLocalTransaction = (userId: string, tx: any) => {
  const allTx = JSON.parse(localStorage.getItem(MOCK_TRANSACTIONS_KEY) || '[]');
  const newTx = {
    id: 'tx_' + Math.random().toString(36).substr(2, 9),
    userId,
    timestamp: new Date().toISOString(),
    ...tx
  };
  allTx.unshift(newTx); // Newest first
  localStorage.setItem(MOCK_TRANSACTIONS_KEY, JSON.stringify(allTx));
  return newTx;
};

// General API Wrapper with failover mechanism
async function apiCall(endpoint: string, options?: RequestInit) {
  const baseUrl = getApiUrl();
  const token = localStorage.getItem('tokenpay_auth_token');

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options?.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(`API error ${response.status}`);
  }

  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return { status: response.status, text };
  }
}

// Discount Calculation Utility
export function getDiscountDetails(expiryDateStr: string) {
  const today = new Date();
  today.setHours(0,0,0,0);
  
  const expiry = new Date(expiryDateStr);
  expiry.setHours(0,0,0,0);
  
  // Diff in days
  const diffTime = expiry.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays <= 0) {
    return { discount: 0.0, badge: '🚨 EXPIRED', badgeColor: 'bg-zinc-800 text-zinc-400' };
  } else if (diffDays <= 1) {
    return { discount: 0.50, badge: '🔥 LAST DAY - 50% OFF!', badgeColor: 'bg-red-500 text-white animate-pulse' };
  } else if (diffDays <= 3) {
    return { discount: 0.20, badge: '⚡ EXPIRING SOON - 20% OFF', badgeColor: 'bg-amber-500 text-white' };
  } else if (diffDays <= 7) {
    return { discount: 0.10, badge: '📅 10% OFF', badgeColor: 'bg-blue-500 text-white' };
  } else {
    return { discount: 0.0, badge: '', badgeColor: '' };
  }
}

export interface SaleRecord {
  id: string;
  orderId: string;
  userId: string;         // Customer ID (who bought it, compatibility)
  customerId: string;     // Customer ID (who bought it, requested)
  buyerId: string;        // Customer ID (who bought it, alias fallback)
  productId: string;      // Product ID (format PROD_XXXXXXXXXX)
  productName: string;    // Name of the product
  name: string;           // Product Name (compatibility)
  category: string;
  quantity: number;       // Quantity purchased
  originalPrice: number;  // original price per unit
  pricePaid: number;      // final price paid per unit
  discountSaved: number;  // discount amount saved
  discountApplied: number; // exact discount applied (requested)
  vendorId: string;       // Vendor ID (who sold it)
  timestamp: string;      // Transaction timestamp
}

export function recordLocalSales(
  userId: string,
  orderId: string,
  items: { productId: string; name: string; quantity: number; price: number }[],
  total: number,
  finalTotal: number
) {
  const salesStr = localStorage.getItem('tokenpay_mock_sales') || '[]';
  let sales: SaleRecord[] = [];
  try {
    sales = JSON.parse(salesStr);
  } catch {
    sales = [];
  }

  const products = getLocalProducts();
  const paymentRatio = total > 0 ? (finalTotal / total) : 1;

  items.forEach(cartItem => {
    // Check both id and productId to be extremely safe during transition:
    const p = products.find(prod => prod.id === cartItem.productId || prod.productId === cartItem.productId);
    const productCategory = p?.category || 'Other';
    const productOriginalPrice = p?.originalPrice || cartItem.price;
    const vendorIdVal = p?.vendorId || 'VENDOR_user123';

    const actualPaidPerUnit = cartItem.price * paymentRatio;
    const totalOriginalVal = productOriginalPrice * cartItem.quantity;
    const totalPaidVal = actualPaidPerUnit * cartItem.quantity;
    const savings = Math.max(0, totalOriginalVal - totalPaidVal);

    const targetProductId = p?.productId || cartItem.productId || ('PROD_MOCK_' + Math.random().toString(36).substr(2, 6).toUpperCase());
    const targetProductName = p?.productName || cartItem.name || 'Unnamed Product';

    sales.push({
      id: 'sale_' + Math.random().toString(36).substr(2, 9),
      orderId,
      userId,
      customerId: userId,
      buyerId: userId,
      productId: targetProductId,
      productName: targetProductName,
      name: targetProductName,
      category: productCategory,
      quantity: cartItem.quantity,
      originalPrice: productOriginalPrice,
      pricePaid: actualPaidPerUnit,
      discountSaved: savings,
      discountApplied: savings,
      vendorId: vendorIdVal,
      timestamp: new Date().toISOString()
    });
  });

  localStorage.setItem('tokenpay_mock_sales', JSON.stringify(sales));
}

// Main API Export Group
export const api = {
  // 1. Health
  health: async () => {
    if (isDemoModeActive()) {
      return { status: "ok", timestamp: new Date().toISOString(), mode: "sandbox" };
    }
    try {
      return await apiCall('/health');
    } catch {
      return { status: "ok", timestamp: new Date().toISOString(), mode: "sandbox_fallback" };
    }
  },

  // 2. Auth Endpoints
  register: async (email: string, name: string, role: 'customer' | 'vendor') => {
    const password = "password123"; // standard testing pw
    if (isDemoModeActive()) {
      const mockUser: User = { uid: 'mock_user_' + Math.random().toString(36).substr(2, 9), email, name, role };
      localStorage.setItem(MOCK_USERS_KEY + '_' + email, JSON.stringify(mockUser));
      return { success: true, ...mockUser, token: "mock_firebase_token" };
    }
    try {
      const res = await apiCall('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, name, role })
      });
      return res;
    } catch (err) {
      console.warn("API registration failed, falling back to Sandbox Mode", err);
      const mockUser: User = { uid: 'mock_user_' + Math.random().toString(36).substr(2, 9), email, name, role };
      localStorage.setItem(MOCK_USERS_KEY + '_' + email, JSON.stringify(mockUser));
      return { success: true, ...mockUser, token: "mock_firebase_token", fallback: true };
    }
  },

  login: async (email: string) => {
    // Check local mocked registers first to carry across user details
    const stored = localStorage.getItem(MOCK_USERS_KEY + '_' + email);
    let mockUser: User = stored ? JSON.parse(stored) : {
      uid: email.includes('vendor') ? 'vendor_123' : 'customer_123',
      email,
      name: email.split('@')[0].toUpperCase(),
      role: email.includes('vendor') ? 'vendor' : 'customer'
    };

    if (isDemoModeActive()) {
      return { success: true, ...mockUser, token: "mock_firebase_token" };
    }

    try {
      const res = await apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password: 'password123' })
      });
      return res;
    } catch (err) {
      console.warn("API login failed, falling back to Sandbox Mode", err);
      return { success: true, ...mockUser, token: "mock_firebase_token", fallback: true };
    }
  },

  // 3. Products Endpoints
  getProducts: async (): Promise<Product[]> => {
    // Rely strictly on local products to enforce clean dynamic state with zero seeded items
    return getLocalProducts();
  },

  getProduct: async (id: string): Promise<Product> => {
    const found = getLocalProducts().find(p => p.id === id);
    if (!found) throw new Error("Product not found");
    return found;
  },

  addProduct: async (product: Omit<Product, 'id' | 'createdAt'>): Promise<Product> => {
    const id = 'prod_' + Math.random().toString(36).substr(2, 9);
    const newProd: Product = { ...product, id, createdAt: new Date().toISOString() };
    return saveLocalProduct(newProd);
  },

  updateProduct: async (id: string, product: Partial<Product>): Promise<Product> => {
    const current = getLocalProducts().find(p => p.id === id);
    if (!current) throw new Error("Product not found to update");
    const updated = { ...current, ...product };
    return saveLocalProduct(updated);
  },

  deleteProduct: async (id: string): Promise<boolean> => {
    deleteLocalProduct(id);
    return true;
  },

  // 4. Wallet Endpoints
  getWallet: async (userId: string): Promise<Wallet> => {
    if (isDemoModeActive()) {
      return getLocalWallet(userId);
    }
    try {
      const wallet = await apiCall(`/wallet/${userId}`);
      if (wallet && typeof wallet.balance === 'number') {
        wallet.balance = Math.max(0, wallet.balance - 1000);
      }
      return wallet;
    } catch {
      return getLocalWallet(userId);
    }
  },

  deposit: async (userId: string, amount: number): Promise<{ success: boolean; newBalance: number; tokensEarned: number }> => {
    if (isDemoModeActive()) {
      const wallet = getLocalWallet(userId);
      const earned = Math.floor(amount / 10); // 1 token per K10 deposited
      wallet.balance += amount;
      wallet.tokenPoints += earned;
      saveLocalWallet(wallet);
      addLocalTransaction(userId, {
        type: 'deposit',
        amount,
        tokenChange: earned,
        description: `Deposited K${amount.toFixed(2)}`
      });
      return { success: true, newBalance: wallet.balance, tokensEarned: earned };
    }
    try {
      const res = await apiCall(`/wallet/${userId}/deposit`, {
        method: 'POST',
        body: JSON.stringify({ amount })
      });
      if (res && typeof res.newBalance === 'number') {
        res.newBalance = Math.max(0, res.newBalance - 1000);
      }
      // also log local transaction for consistent UI list display
      addLocalTransaction(userId, {
        type: 'deposit',
        amount,
        tokenChange: res.tokensEarned || Math.floor(amount/10),
        description: `Deposited K${amount.toFixed(2)}`
      });
      return res;
    } catch {
      const wallet = getLocalWallet(userId);
      const earned = Math.floor(amount / 10);
      wallet.balance += amount;
      wallet.tokenPoints += earned;
      saveLocalWallet(wallet);
      addLocalTransaction(userId, {
        type: 'deposit',
        amount,
        tokenChange: earned,
        description: `Deposited K${amount.toFixed(2)} (Sandbox fall)`
      });
      return { success: true, newBalance: wallet.balance, tokensEarned: earned };
    }
  },

  withdraw: async (userId: string, amount: number): Promise<{ success: boolean; newBalance: number; tokensDeducted: number }> => {
    const tokensToDeduct = Math.floor(amount / 10);
    if (isDemoModeActive()) {
      const wallet = getLocalWallet(userId);
      if (wallet.balance < amount) throw new Error("Insufficient balance");
      wallet.balance -= amount;
      wallet.tokenPoints = Math.max(0, wallet.tokenPoints - tokensToDeduct);
      saveLocalWallet(wallet);
      addLocalTransaction(userId, {
        type: 'withdraw',
        amount,
        tokenChange: -tokensToDeduct,
        description: `Withdrew K${amount.toFixed(2)}`
      });
      return { success: true, newBalance: wallet.balance, tokensDeducted: tokensToDeduct };
    }
    try {
      const res = await apiCall(`/wallet/${userId}/withdraw`, {
        method: 'POST',
        body: JSON.stringify({ amount })
      });
      if (res && typeof res.newBalance === 'number') {
        res.newBalance = Math.max(0, res.newBalance - 1000);
      }
      addLocalTransaction(userId, {
        type: 'withdraw',
        amount,
        tokenChange: -tokensToDeduct,
        description: `Withdrew K${amount.toFixed(2)}`
      });
      return { ...res, tokensDeducted: res.tokensDeducted !== undefined ? res.tokensDeducted : tokensToDeduct };
    } catch {
      const wallet = getLocalWallet(userId);
      if (wallet.balance < amount) throw new Error("Insufficient balance");
      wallet.balance -= amount;
      wallet.tokenPoints = Math.max(0, wallet.tokenPoints - tokensToDeduct);
      saveLocalWallet(wallet);
      addLocalTransaction(userId, {
        type: 'withdraw',
        amount,
        tokenChange: -tokensToDeduct,
        description: `Withdrew K${amount.toFixed(2)} (Sandbox fall)`
      });
      return { success: true, newBalance: wallet.balance, tokensDeducted: tokensToDeduct };
    }
  },

  // 5. Cart & Checkout Endpoints
  checkout: async (payload: {
    userId: string;
    total: number;
    useTokens: boolean;
    tokensUsed: number;
    items: { productId: string; name: string; quantity: number; price: number }[];
  }) => {
    if (isDemoModeActive()) {
      const wallet = getLocalWallet(payload.userId);
      const discount = payload.useTokens ? payload.tokensUsed : 0;
      const finalTotal = payload.total - discount;

      if (wallet.balance < finalTotal) {
        throw new Error("Insufficient wallet balance for purchase");
      }

      wallet.balance -= finalTotal;
      if (payload.useTokens) {
        wallet.tokenPoints -= payload.tokensUsed;
      }
      // Deduct item quantities from inventory
      const products = getLocalProducts();
      payload.items.forEach(cartItem => {
         const p = products.find(prod => prod.id === cartItem.productId);
         if (p) {
           p.quantity = Math.max(0, p.quantity - cartItem.quantity);
           saveLocalProduct(p);
         }
      });

      saveLocalWallet(wallet);
      addLocalTransaction(payload.userId, {
        type: 'purchase',
        amount: finalTotal,
        tokenChange: payload.useTokens ? -payload.tokensUsed : 0,
        description: `Purchased ${payload.items.length} item(s)`
      });

      const orderId = 'order_' + Math.floor(Math.random() * 900000000 + 100000000);
      recordLocalSales(payload.userId, orderId, payload.items, payload.total, finalTotal);

      return {
        success: true,
        orderId,
        originalTotal: payload.total,
        discountAmount: discount,
        finalTotal,
        tokensRemaining: wallet.tokenPoints,
        newBalance: wallet.balance
      };
    }

    try {
      const res = await apiCall('/cart/checkout', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      if (res && typeof res.newBalance === 'number') {
        res.newBalance = Math.max(0, res.newBalance - 1000);
      }
      // apply same inventory/wallet update locally to mirror live API state if down
      addLocalTransaction(payload.userId, {
        type: 'purchase',
        amount: res.finalTotal,
        tokenChange: payload.useTokens ? -payload.tokensUsed : 0,
        description: `Purchased ${payload.items.length} item(s)`
      });
      recordLocalSales(payload.userId, res.orderId || 'order_api', payload.items, payload.total, res.finalTotal);
      return res;
    } catch {
      console.warn("Live checkout failed, attempting sandbox transaction...");
      // execute sandbox fallback automatically
      const wallet = getLocalWallet(payload.userId);
      const discount = payload.useTokens ? payload.tokensUsed : 0;
      const finalTotal = payload.total - discount;

      if (wallet.balance < finalTotal) {
        throw new Error("Insufficient wallet balance for purchase");
      }

      wallet.balance -= finalTotal;
      if (payload.useTokens) {
        wallet.tokenPoints -= payload.tokensUsed;
      }

      saveLocalWallet(wallet);
      addLocalTransaction(payload.userId, {
        type: 'purchase',
        amount: finalTotal,
        tokenChange: payload.useTokens ? -payload.tokensUsed : 0,
        description: `Purchased ${payload.items.length} item(s) (Sandbox Fallback)`
      });

      const orderId = 'order_' + Math.floor(Math.random() * 900000000 + 100000000);
      recordLocalSales(payload.userId, orderId, payload.items, payload.total, finalTotal);

      return {
        success: true,
        orderId,
        originalTotal: payload.total,
        discountAmount: discount,
        finalTotal,
        tokensRemaining: wallet.tokenPoints,
        newBalance: wallet.balance
      };
    }
  },

  // 6. Vendor reports & analytics
  getVendorStats: async (vendorId?: string) => {
    if (isDemoModeActive()) {
      const allProducts = getLocalProducts();
      const products = vendorId ? allProducts.filter(p => p.vendorId === vendorId) : allProducts;
      let totalValue = 0;
      let expiringSoon = 0;
      products.forEach(p => {
        totalValue += p.originalPrice * p.quantity;
        const diff = getDiscountDetails(p.expiryDate);
        if (diff.discount > 0) expiringSoon++;
      });
      return {
        totalProducts: products.length,
        expiringSoon,
        totalValue,
        wasteReduction: 28 // baseline sample indicator
      };
    }

    try {
      return await apiCall(vendorId ? `/vendor/stats?vendorId=${vendorId}` : '/vendor/stats');
    } catch {
      const allProducts = getLocalProducts();
      const products = vendorId ? allProducts.filter(p => p.vendorId === vendorId) : allProducts;
      let totalValue = 0;
      let expiringSoon = 0;
      products.forEach(p => {
        totalValue += p.originalPrice * p.quantity;
        const diff = getDiscountDetails(p.expiryDate);
        if (diff.discount > 0) expiringSoon++;
      });
      return {
        totalProducts: products.length,
        expiringSoon,
        totalValue,
        wasteReduction: 28
      };
    }
  },

  seedDb: async () => {
    try {
      return await apiCall('/seed', { method: 'POST' });
    } catch (err) {
      // Seed locally too
      localStorage.setItem(MOCK_PRODUCTS_KEY, JSON.stringify(INITIAL_MOCK_PRODUCTS));
      return { success: true, seededProducts: INITIAL_MOCK_PRODUCTS.length };
    }
  }
};
