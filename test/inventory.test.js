const test = require('node:test');
const assert = require('node:assert');

const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

function lineItem(product, qty) {
  return {
    id: product.id,
    sku: product.sku,
    name: product.name,
    hsn: product.hsn,
    price: product.price,
    qty: qty
  };
}

test('CURRENT BEHAVIOUR: inventory.check allows qty 1 when sellable stock is 1', function () {
  const product = { id: 1, name: 'One', stock: 1, reserved: 0 };

  assert.deepStrictEqual(inventory.check([product], [lineItem(product, 1)]), { ok: true });
});

test('CURRENT BEHAVIOUR: inventory.check rejects qty 2 when sellable stock is 1', function () {
  const product = { id: 1, name: 'One', stock: 1, reserved: 0 };

  assert.deepStrictEqual(inventory.check([product], [lineItem(product, 2)]), {
    ok: false,
    msg: 'One is out of stock (1 sellable available)'
  });
});

test('CURRENT BEHAVIOUR: inventory.check allows qty 0 when sellable stock is 1', function () {
  const product = { id: 1, name: 'One', stock: 1, reserved: 0 };

  assert.deepStrictEqual(inventory.check([product], [lineItem(product, 0)]), { ok: true });
});

test('CURRENT BEHAVIOUR: inventory.check allows qty 1 when stock 4 has 3 reserved', function () {
  const product = { id: 1, name: 'Four', stock: 4, reserved: 3 };

  assert.deepStrictEqual(inventory.check([product], [lineItem(product, 1)]), { ok: true });
});

test('CURRENT BEHAVIOUR: reserving then cancelling a pending order restores stock once', function () {
  const product = { id: 1, sku: 'ONE', name: 'One', hsn: '1001', price: 10, stock: 4, reserved: 3 };
  const items = [lineItem(product, 1)];
  const db = { products: [product], orders: [], nextOrderId: 1001, customers: [] };
  const order = orders.add(db, {
    status: 'pending',
    items: items,
    paymentMode: 'cash',
    total: 10
  });

  assert.deepStrictEqual({ stock: product.stock, reserved: product.reserved }, { stock: 4, reserved: 3 });
  inventory.reserve(db.products, items);
  assert.deepStrictEqual({ stock: product.stock, reserved: product.reserved }, { stock: 3, reserved: 3 });

  orders.cancel(db, order.id, 'test cancellation');
  assert.deepStrictEqual({ stock: product.stock, reserved: product.reserved }, { stock: 4, reserved: 3 });
});

test('correct behaviour: exact sellable quantity is allowed and cancellation restores stock exactly once', function () {
  const product = { id: 1, sku: 'ONE', name: 'One', hsn: '1001', price: 10, stock: 4, reserved: 3 };
  const items = [lineItem(product, 1)];
  const db = { products: [product], orders: [], nextOrderId: 1001, customers: [] };
  const order = orders.add(db, {
    status: 'pending',
    items: items,
    paymentMode: 'cash',
    total: 10
  });

  assert.deepStrictEqual(inventory.check(db.products, items), { ok: true });
  inventory.reserve(db.products, items);
  assert.deepStrictEqual({ stock: product.stock, reserved: product.reserved }, { stock: 3, reserved: 3 });

  assert.strictEqual(orders.cancel(db, order.id, 'test cancellation').ok, true);
  assert.deepStrictEqual({ stock: product.stock, reserved: product.reserved }, { stock: 4, reserved: 3 });
  assert.strictEqual(orders.cancel(db, order.id, 'duplicate cancellation').ok, false);
  assert.deepStrictEqual({ stock: product.stock, reserved: product.reserved }, { stock: 4, reserved: 3 });
});
