/**
 * Printer Service
 * Handles receipt printing for POS transactions
 */

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const bodyParser = require('body-parser');
const { NodePrintNode } = require('node-thermal-printer');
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

// Printer configuration
const printerConfig = {
  type: 'epson', // Or 'star'
  interface: process.env.PRINTER_INTERFACE || '/dev/usb/lp0', // Linux example
  // interface: process.env.PRINTER_INTERFACE || 'COM1', // Windows example
  options: {
    timeout: 1000
  },
  width: 48, // Number of characters in one line (default 48)
  characterSet: 'SLOVENIA', // Character set default SLOVENIA
  removeSpecialCharacters: false, // Removes special characters if true (default false)
  replaceSpecialCharacters: true, // Replaces special characters listed in config files if true (default true)
  // lineCharacter: '-', // Use custom character for drawing lines (default -)
};

let printer;
let printerStatus = 'disconnected';
let simulatedMode = true; // Set to false when actual printer is available

// Initialize printer
const initPrinter = async () => {
  try {
    if (!simulatedMode) {
      printer = new NodePrintNode(printerConfig.type, printerConfig);
      await printer.init();
      printerStatus = 'ready';
      console.log('Printer connected and ready');
    } else {
      console.log('Printer in simulation mode');
      printerStatus = 'ready';
    }
  } catch (error) {
    console.error('Error initializing printer:', error.message);
    printerStatus = 'error';
  }
};

// Function to print receipt
const printReceipt = async (transaction) => {
  console.log('Printing receipt for transaction:', transaction.id);
  
  try {
    if (!simulatedMode && printer) {
      // Print header
      printer.alignCenter();
      printer.setTextQuadArea();
      printer.println('BUSINESS NAME');
      printer.setTextSize(0, 0);
      printer.println('123 Business Street');
      printer.println('City, State 12345');
      printer.println('Phone: (123) 456-7890');
      printer.println('');
      
      // Print transaction info
      printer.alignLeft();
      printer.println(`Receipt #: ${transaction.id}`);
      printer.println(`Date: ${transaction.timestamp}`);
      printer.println('--------------------------------');
      
      // Print items
      transaction.items.forEach(item => {
        printer.println(`${item.name} (${item.quantity})`);
        printer.println(`     $${item.price.toFixed(2)} x ${item.quantity} = $${(item.price * item.quantity).toFixed(2)}`);
      });
      
      printer.println('--------------------------------');
      printer.println(`TOTAL: $${transaction.total.toFixed(2)}`);
      printer.println(`Payment: ${transaction.paymentMethod.toUpperCase()}`);
      printer.println('');
      
      // Print footer
      printer.alignCenter();
      printer.println('Thank you for your business!');
      printer.println('Please come again');
      
      // Cut the paper
      printer.cut();
      
      // Send buffer to printer
      await printer.execute();
    } else {
      // Simulate printing in development mode
      console.log('=== RECEIPT START ===');
      console.log('BUSINESS NAME');
      console.log('123 Business Street');
      console.log('City, State 12345');
      console.log('Phone: (123) 456-7890');
      console.log('');
      console.log(`Receipt #: ${transaction.id}`);
      console.log(`Date: ${transaction.timestamp}`);
      console.log('--------------------------------');
      
      transaction.items.forEach(item => {
        console.log(`${item.name} (${item.quantity})`);
        console.log(`     $${item.price.toFixed(2)} x ${item.quantity} = $${(item.price * item.quantity).toFixed(2)}`);
      });
      
      console.log('--------------------------------');
      console.log(`TOTAL: $${transaction.total.toFixed(2)}`);
      console.log(`Payment: ${transaction.paymentMethod.toUpperCase()}`);
      console.log('');
      console.log('Thank you for your business!');
      console.log('Please come again');
      console.log('=== RECEIPT END ===');
    }
    
    // Emit success event
    io.emit('receipt-printed', {
      transactionId: transaction.id,
      status: 'completed',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Error printing receipt:', error.message);
    
    // Emit error event
    io.emit('print-error', {
      transactionId: transaction.id,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
};

// Routes
app.get('/api/printer/status', (req, res) => {
  res.json({ 
    status: printerStatus,
    simulatedMode,
    connected: printerStatus === 'ready'
  });
});

app.post('/api/printer/print-test', async (req, res) => {
  const testTransaction = {
    id: 'TEST-' + Date.now(),
    timestamp: new Date().toISOString(),
    items: [
      { name: 'Test Item 1', price: 10.99, quantity: 1 },
      { name: 'Test Item 2', price: 5.49, quantity: 2 }
    ],
    total: 21.97,
    paymentMethod: 'test'
  };
  
  await printReceipt(testTransaction);
  res.json({ success: true, message: 'Test receipt sent to printer' });
});

// Socket connections
io.on('connection', (socket) => {
  console.log('Printer client connected:', socket.id);
  
  socket.emit('printer-status', { status: printerStatus, simulatedMode });
  
  socket.on('disconnect', () => {
    console.log('Printer client disconnected:', socket.id);
  });
  
  // Listen for print commands
  socket.on('print-receipt', (transaction) => {
    printReceipt(transaction);
  });
});

// Initialize printer on startup
initPrinter();

const PORT = process.env.PRINTER_SERVICE_PORT || 3003;
server.listen(PORT, () => {
  console.log(`Printer Service running on port ${PORT}`);
  console.log(`Printer Status: ${printerStatus}`);
  console.log(`Simulated Mode: ${simulatedMode}`);
});

module.exports = { printReceipt };