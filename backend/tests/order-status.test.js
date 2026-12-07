const test = require('node:test');
const assert = require('node:assert/strict');
const { canCustomerCancelOrder, canTransitionOrderStatus, isValidOrderStatus } = require('../src/order-status');

test('accepts only known order statuses', () => {
  assert.equal(isValidOrderStatus('cancelled'), true);
  assert.equal(isValidOrderStatus('unknown'), false);
});

test('a cancelled order cannot be reactivated', () => {
  assert.equal(canTransitionOrderStatus('cancelled', 'processing'), false);
  assert.equal(canTransitionOrderStatus('cancelled', 'cancelled'), true);
});

test('an active order can be cancelled', () => {
  assert.equal(canTransitionOrderStatus('processing', 'cancelled'), true);
});

test('customers can cancel only orders that have not shipped', () => {
  assert.equal(canCustomerCancelOrder('pending'), true);
  assert.equal(canCustomerCancelOrder('processing'), true);
  assert.equal(canCustomerCancelOrder('shipped'), false);
  assert.equal(canCustomerCancelOrder('completed'), false);
  assert.equal(canCustomerCancelOrder('cancelled'), false);
});
