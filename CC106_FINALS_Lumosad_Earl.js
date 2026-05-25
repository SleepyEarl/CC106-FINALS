//Singleton Pattern 
class DataStore {
  constructor() {
    if (DataStore._instance) {
      return DataStore._instance;
    }
    this._data = {};
    DataStore._instance = this;
  }
  static getInstance() {
    if (!DataStore._instance) new DataStore();
    return DataStore._instance;
  }
  get(key)        { return this._data[key]; }
  set(key, value) { this._data[key] = value; }
  getAll()        { return { ...this._data }; }
}
DataStore._instance = null;

console.log('── Singleton Pattern ──────────────────────────────────────');
const store1 = DataStore.getInstance();
const store2 = DataStore.getInstance();
store1.set('cart', [{ id: 1, name: 'VIP Rank', qty: 1 }]);
console.log(`store1 === store2: ${store1 === store2}`);
console.log(`Cart contents: ${JSON.stringify(store2.get('cart'))}`);


//Factory Pattern
class IProduct {
  getName()     { throw new Error('getName() not implemented'); }
  getPrice()    { throw new Error('getPrice() not implemented'); }
  getCategory() { throw new Error('getCategory() not implemented'); }
}

class RankProduct extends IProduct {
  constructor(d) { super(); this._d = d; }
  getName()     { return this._d.name; }
  getPrice()    { return this._d.price; }
  getCategory() { return 'Ranks'; }
}

class KeyProduct extends IProduct {
  constructor(d) { super(); this._d = d; }
  getName()     { return this._d.name; }
  getPrice()    { return this._d.price * 0.9; }
  getCategory() { return 'Keys'; }
}

class StoreItemFactory {
  static create(type, data) {
    switch (type) {
      case 'Ranks':   return new RankProduct(data);
      case 'Keys':    return new KeyProduct(data);
      case 'Bundles': return new BundleProduct(data);
      default: throw new Error(`Unknown type: ${type}`);
    }
  }
}

// Usage
console.log('\n── Factory Pattern ────────────────────────────────────────');
const item = StoreItemFactory.create('Ranks', { name: 'VIP Rank', price: 500 });
console.log(`Product name: ${item.getName()}`);
console.log(`Category: ${item.getCategory()}`);
console.log(`Price: ${item.getPrice()}`);



//Observer Pattern
class EventEmitter {
  constructor() { this._listeners = new Map(); }
  on(event, cb)  {
    if (!this._listeners.has(event)) this._listeners.set(event, []);
    this._listeners.get(event).push(cb);
  }
  emit(event, data) {
    (this._listeners.get(event) || []).forEach(cb => cb(data));
  }
}

class CartRepository {
  constructor(dataStore) { this._store = dataStore; }
  getItems() { return this._store.get('cart') || []; }
  clear() { this._store.set('cart', []); }
}

class StoreService extends EventEmitter {
  constructor(cartRepo) { super(); this._repo = cartRepo; }
  checkout(user, discountPct = 0) {
    const items = this._repo.getItems();
    const total = items.reduce((s, i) => s + i.getPrice() * i.qty, 0);
    const final = total * (1 - discountPct / 100);
    this._repo.clear();
    const itemsDesc = items.map(i => `${i.name} x${i.qty}`).join(', ');
    this.emit('purchase', { user, items, total: final, itemsDesc }); //notify observers
    return final;
  }
}

// Setup observers
console.log('\n── Observer Pattern ───────────────────────────────────────');
const svc = new StoreService(new CartRepository(DataStore.getInstance()));
svc.on('purchase', ({ user, items, total, itemsDesc }) => {
  console.log(`Discord: ${user} spent ${total} PTS on [${itemsDesc}]`);
});
svc.on('purchase', ({ user }) => {
  console.log(`UI: Showing success toast for ${user}`);
});

const rankProduct = StoreItemFactory.create('Ranks', { name: 'VIP Rank', price: 500 });
const cartItem = { name: 'VIP Rank', qty: 1, getPrice() { return rankProduct.getPrice(); } };
DataStore.getInstance().set('cart', [cartItem]);
svc.checkout('Player_Steve');