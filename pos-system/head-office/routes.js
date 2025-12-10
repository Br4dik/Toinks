/**
 * Head Office API Routes
 */

const express = require('express');
const router = express.Router();

// Import models if needed
// const { Product, Transaction } = require('../shared/models');

// Get all inventory
router.get('/inventory', (req, res) => {
  // This would typically fetch from a database
  // For now, we're using in-memory storage in the server
  res.json({ message: 'Use the Head Office server directly for inventory management' });
});

// Get sales reports
router.get('/reports/sales', (req, res) => {
  res.json({ message: 'Use the Head Office server directly for sales reports' });
});

// Get transaction history
router.get('/transactions', (req, res) => {
  res.json({ message: 'Use the Head Office server directly for transaction history' });
});

// Get POS terminals status
router.get('/terminals', (req, res) => {
  res.json({ message: 'Use the Head Office server directly for terminal management' });
});

module.exports = router;