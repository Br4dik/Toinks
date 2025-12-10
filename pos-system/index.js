/**
 * Main entry point for the POS System
 * This file orchestrates the Head Office, POS Terminal, and Printer Service
 */

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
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
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import services
const headOfficeRoutes = require('./head-office/routes');
const posTerminalRoutes = require('./pos-terminal/routes');
const printerService = require('./printer-service/service');

// Use routes
app.use('/api/head-office', headOfficeRoutes);
app.use('/api/pos-terminal', posTerminalRoutes);

// Socket connections for real-time communication
io.on('connection', (socket) => {
  console.log('A client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('A client disconnected:', socket.id);
  });
  
  // Handle POS transactions
  socket.on('pos-transaction', (data) => {
    console.log('New transaction received:', data);
    // Process transaction and send to head office
    io.emit('transaction-update', data);
    
    // Print receipt
    printerService.printReceipt(data);
  });
  
  // Handle inventory updates
  socket.on('inventory-update', (data) => {
    console.log('Inventory update received:', data);
    io.emit('inventory-changed', data);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`POS System Server running on port ${PORT}`);
  console.log('Head Office Service: http://localhost:3000/api/head-office');
  console.log('POS Terminal Service: http://localhost:3000/api/pos-terminal');
});