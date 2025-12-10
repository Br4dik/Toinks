/**
 * Shared data models for the POS System
 */

// Product model
class Product {
  constructor(id, name, price, quantity, category, description = '') {
    this.id = id;
    this.name = name;
    this.price = parseFloat(price);
    this.quantity = parseInt(quantity);
    this.category = category;
    this.description = description;
    this.createdAt = new Date().toISOString();
    this.updatedAt = new Date().toISOString();
  }

  updateQuantity(amount) {
    this.quantity += amount;
    this.updatedAt = new Date().toISOString();
  }

  updatePrice(newPrice) {
    this.price = parseFloat(newPrice);
    this.updatedAt = new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      price: this.price,
      quantity: this.quantity,
      category: this.category,
      description: this.description,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

// Transaction model
class Transaction {
  constructor(items, paymentMethod = 'cash', customer = null) {
    this.id = Date.now().toString();
    this.items = items.map(item => ({
      id: item.id,
      name: item.name,
      price: parseFloat(item.price),
      quantity: parseInt(item.quantity),
      subtotal: parseFloat((item.price * item.quantity).toFixed(2))
    }));
    this.total = parseFloat(this.calculateTotal().toFixed(2));
    this.paymentMethod = paymentMethod;
    this.customer = customer;
    this.timestamp = new Date().toISOString();
    this.status = 'completed';
  }

  calculateTotal() {
    return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }

  toJSON() {
    return {
      id: this.id,
      items: this.items,
      total: this.total,
      paymentMethod: this.paymentMethod,
      customer: this.customer,
      timestamp: this.timestamp,
      status: this.status
    };
  }
}

// Customer model
class Customer {
  constructor(name, email, phone, address = {}) {
    this.id = Date.now().toString();
    this.name = name;
    this.email = email;
    this.phone = phone;
    this.address = address;
    this.createdAt = new Date().toISOString();
    this.updatedAt = new Date().toISOString();
    this.totalSpent = 0;
    this.visitCount = 0;
  }

  addPurchase(amount) {
    this.totalSpent += parseFloat(amount);
    this.visitCount++;
    this.updatedAt = new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      phone: this.phone,
      address: this.address,
      totalSpent: parseFloat(this.totalSpent.toFixed(2)),
      visitCount: this.visitCount,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

// Inventory movement model
class InventoryMovement {
  constructor(productId, quantityChange, reason, referenceId = null) {
    this.id = Date.now().toString();
    this.productId = productId;
    this.quantityChange = parseInt(quantityChange);
    this.reason = reason;
    this.referenceId = referenceId;
    this.timestamp = new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      productId: this.productId,
      quantityChange: this.quantityChange,
      reason: this.reason,
      referenceId: this.referenceId,
      timestamp: this.timestamp
    };
  }
}

module.exports = {
  Product,
  Transaction,
  Customer,
  InventoryMovement
};