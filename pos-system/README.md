# POS System with Head Office and Receipt Printing

A comprehensive Point of Sale (POS) system with Head Office functionality and integrated receipt printing.

## Features

- **Head Office Service**: Centralized inventory management, sales reporting, and POS terminal monitoring
- **POS Terminal**: Customer-facing interface for processing transactions
- **Receipt Printing**: Automated receipt printing for each transaction
- **Real-time Communication**: WebSocket-based communication between components
- **Responsive Web Interface**: Modern UI for POS operators

## Architecture

The system consists of three main services:

1. **Head Office Service** (port 3001): Manages inventory, sales reports, and communicates with POS terminals
2. **POS Terminal Service** (port 3002): Handles customer transactions and displays
3. **Printer Service** (port 3003): Manages receipt printing for transactions

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables in `.env` file

## Usage

### Running the Services

You can run all services together:

```bash
npm start
```

Or run individual services:

```bash
# Head Office Service
npm run head-office

# POS Terminal Service
npm run pos-terminal

# Printer Service
npm run printer-service
```

### Configuration

The system can be configured via the `.env` file:

- `PORT`: Main server port (default: 3000)
- `HEAD_OFFICE_PORT`: Head Office service port (default: 3001)
- `POS_TERMINAL_PORT`: POS Terminal service port (default: 3002)
- `PRINTER_SERVICE_PORT`: Printer service port (default: 3003)
- `PRINTER_INTERFACE`: Printer connection interface (e.g., `/dev/usb/lp0` or `COM1`)

### POS Terminal Interface

Access the POS Terminal interface at `http://localhost:3002` to:

- Browse and search inventory
- Add items to cart
- Process transactions
- Select payment methods
- Print receipts

## API Endpoints

### Head Office API
- `GET /api/head-office/inventory` - Get all inventory items
- `POST /api/head-office/inventory` - Add new inventory item
- `PUT /api/head-office/inventory/:id` - Update inventory item
- `GET /api/head-office/transactions` - Get transaction history
- `GET /api/head-office/sales-report` - Get sales report
- `GET /api/head-office/pos-terminals` - Get connected POS terminals

### POS Terminal API
- `GET /api/pos-terminal/cart` - Get current cart
- `POST /api/pos-terminal/cart/add` - Add item to cart
- `PUT /api/pos-terminal/cart/update` - Update cart item quantity
- `DELETE /api/pos-terminal/cart/remove/:id` - Remove item from cart
- `POST /api/pos-terminal/cart/checkout` - Process checkout
- `GET /api/pos-terminal/inventory` - Get available inventory
- `GET /api/pos-terminal/status` - Get terminal status

### Printer Service API
- `GET /api/printer/status` - Get printer status
- `POST /api/printer/print-test` - Print a test receipt

## Components Communication

- POS terminals connect to Head Office via WebSockets to sync inventory and send transactions
- When a transaction is completed, the POS terminal sends it to Head Office for processing
- Head Office updates inventory and sends confirmation back to all connected terminals
- Head Office triggers receipt printing via the Printer Service

## Receipt Printing

The system supports thermal receipt printers via the `node-thermal-printer` library. The system operates in simulated mode by default. To enable actual printing:

1. Update the `PRINTER_INTERFACE` in `.env` to match your printer's connection
2. Change `simulatedMode` to `false` in `/printer-service/service.js`
3. Ensure your printer is connected and accessible

## Development

To run in development mode with auto-restart:

```bash
npm run dev
```

## Technologies Used

- Node.js
- Express.js
- Socket.IO
- node-thermal-printer
- HTML/CSS/JavaScript (for POS interface)
- CORS for cross-origin requests

## Future Enhancements

- Database integration (PostgreSQL/MongoDB)
- User authentication and authorization
- Advanced reporting dashboard
- Multi-location support
- Offline mode capability
- Barcode scanning integration
- Customer loyalty program
- Inventory reorder alerts