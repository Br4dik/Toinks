/**
 * POS Terminal Service
 * Handles customer transactions and communicates with Head Office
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
app.use(express.static('public'));

// POS Terminal state
let currentCart = [];
let inventory = [];
let connectedToHeadOffice = false;

// Connect to Head Office
const connectToHeadOffice = () => {
  // In a real implementation, this would establish a WebSocket connection to Head Office
  console.log('Attempting to connect to Head Office...');
  // Simulate connection
  setTimeout(() => {
    connectedToHeadOffice = true;
    console.log('Connected to Head Office!');
  }, 1000);
};

// Routes
app.get('/api/pos-terminal/cart', (req, res) => {
  res.json(currentCart);
});

app.post('/api/pos-terminal/cart/add', (req, res) => {
  const { itemId, quantity = 1 } = req.body;
  const item = inventory.find(i => i.id === itemId);
  
  if (item) {
    if (item.quantity >= quantity) {
      const existingItem = currentCart.find(cartItem => cartItem.id === itemId);
      
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        currentCart.push({ ...item, quantity });
      }
      
      res.json(currentCart);
    } else {
      res.status(400).json({ error: 'Insufficient inventory' });
    }
  } else {
    res.status(404).json({ error: 'Item not found' });
  }
});

app.put('/api/pos-terminal/cart/update', (req, res) => {
  const { itemId, quantity } = req.body;
  const itemIndex = currentCart.findIndex(item => item.id === itemId);
  
  if (itemIndex !== -1) {
    if (quantity <= 0) {
      currentCart.splice(itemIndex, 1);
    } else {
      currentCart[itemIndex].quantity = quantity;
    }
    res.json(currentCart);
  } else {
    res.status(404).json({ error: 'Item not found in cart' });
  }
});

app.delete('/api/pos-terminal/cart/remove/:id', (req, res) => {
  const id = parseInt(req.params.id);
  currentCart = currentCart.filter(item => item.id !== id);
  res.json(currentCart);
});

app.post('/api/pos-terminal/cart/checkout', (req, res) => {
  if (currentCart.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }
  
  // Calculate total
  const total = currentCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Create transaction
  const transaction = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    items: [...currentCart],
    total: parseFloat(total.toFixed(2)),
    paymentMethod: req.body.paymentMethod || 'cash',
    customer: req.body.customer || null
  };
  
  // Clear cart
  currentCart = [];
  
  // Send transaction to Head Office via socket
  io.emit('new-transaction', transaction);
  
  res.json({ 
    success: true, 
    transaction,
    message: 'Transaction completed successfully'
  });
});

app.get('/api/pos-terminal/inventory', (req, res) => {
  res.json(inventory);
});

app.get('/api/pos-terminal/status', (req, res) => {
  res.json({ 
    connectedToHeadOffice,
    cartItems: currentCart.length,
    inventoryItems: inventory.length
  });
});

// Socket connections
io.on('connection', (socket) => {
  console.log('POS UI connected:', socket.id);
  
  // Send current cart to new connection
  socket.emit('cart-updated', currentCart);
  socket.emit('inventory-updated', inventory);
  socket.emit('connection-status', { connectedToHeadOffice });
  
  socket.on('disconnect', () => {
    console.log('POS UI disconnected:', socket.id);
  });
  
  // Handle manual inventory refresh
  socket.on('refresh-inventory', () => {
    socket.emit('inventory-updated', inventory);
  });
});

// Initialize connection to Head Office
connectToHeadOffice();

const PORT = process.env.POS_TERMINAL_PORT || 3002;
server.listen(PORT, () => {
  console.log(`POS Terminal Service running on port ${PORT}`);
  console.log(`Connected to Head Office: ${connectedToHeadOffice}`);
  console.log(`Current Cart Items: ${currentCart.length}`);
});