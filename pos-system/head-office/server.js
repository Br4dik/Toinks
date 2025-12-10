/**
 * Head Office Service
 * Manages inventory, sales reports, and centralized data
 */

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Mock database for head office
let inventory = [
  { id: 1, name: 'Product A', price: 10.99, quantity: 100, category: 'Electronics' },
  { id: 2, name: 'Product B', price: 5.49, quantity: 50, category: 'Clothing' },
  { id: 3, name: 'Product C', price: 15.99, quantity: 75, category: 'Home & Garden' }
];

let transactions = [];
let salesReport = {
  totalSales: 0,
  dailySales: 0,
  monthlySales: 0
};

// Routes
app.get('/api/head-office/inventory', (req, res) => {
  res.json(inventory);
});

app.post('/api/head-office/inventory', (req, res) => {
  const newItem = req.body;
  newItem.id = inventory.length + 1;
  inventory.push(newItem);
  io.emit('inventory-updated', inventory);
  res.status(201).json(newItem);
});

app.put('/api/head-office/inventory/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = inventory.findIndex(item => item.id === id);
  
  if (index !== -1) {
    inventory[index] = { ...inventory[index], ...req.body };
    io.emit('inventory-updated', inventory);
    res.json(inventory[index]);
  } else {
    res.status(404).json({ error: 'Item not found' });
  }
});

app.get('/api/head-office/transactions', (req, res) => {
  res.json(transactions);
});

app.get('/api/head-office/sales-report', (req, res) => {
  res.json(salesReport);
});

app.get('/api/head-office/pos-terminals', (req, res) => {
  // Return list of connected POS terminals
  const connectedSockets = Object.keys(io.sockets.sockets);
  res.json({
    count: connectedSockets.length,
    terminals: connectedSockets.map((id, index) => ({
      id: index + 1,
      socketId: id,
      status: 'connected'
    }))
  });
});

// Socket connections
io.on('connection', (socket) => {
  console.log('POS Terminal connected to Head Office:', socket.id);
  
  // Send initial inventory to new POS terminal
  socket.emit('initial-inventory', inventory);
  
  socket.on('disconnect', () => {
    console.log('POS Terminal disconnected:', socket.id);
  });
  
  // Handle new transaction from POS terminal
  socket.on('new-transaction', (transaction) => {
    console.log('New transaction received from POS terminal:', transaction);
    
    // Update inventory
    transaction.items.forEach(item => {
      const inventoryItem = inventory.find(i => i.id === item.id);
      if (inventoryItem) {
        inventoryItem.quantity -= item.quantity;
      }
    });
    
    // Add transaction to records
    transactions.push(transaction);
    
    // Update sales report
    salesReport.totalSales += transaction.total;
    salesReport.dailySales += transaction.total;
    
    // Broadcast updates to all connected terminals
    io.emit('transaction-completed', transaction);
    io.emit('inventory-updated', inventory);
    io.emit('sales-report-updated', salesReport);
  });
  
  // Handle inventory update request
  socket.on('update-inventory', (data) => {
    const { id, quantity } = data;
    const item = inventory.find(i => i.id === id);
    if (item) {
      item.quantity = quantity;
      io.emit('inventory-updated', inventory);
    }
  });
});

const PORT = process.env.HEAD_OFFICE_PORT || 3001;
server.listen(PORT, () => {
  console.log(`Head Office Service running on port ${PORT}`);
  console.log(`Connected POS Terminals: 0`);
  console.log(`Inventory Items: ${inventory.length}`);
  console.log(`Total Transactions: ${transactions.length}`);
});