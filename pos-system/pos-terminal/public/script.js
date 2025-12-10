// POS Terminal Frontend JavaScript

// Socket connection
const socket = io();

// DOM Elements
const connectionStatus = document.getElementById('connection-status');
const timeDisplay = document.getElementById('time-display');
const inventoryList = document.getElementById('inventory-list');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const clearCartBtn = document.getElementById('clear-cart-btn');
const checkoutBtn = document.getElementById('checkout-btn');
const notification = document.getElementById('notification');
const notificationMessage = document.getElementById('notification-message');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');

// Global state
let inventory = [];
let currentCart = [];

// Update time display
function updateTime() {
    const now = new Date();
    timeDisplay.textContent = now.toLocaleTimeString();
}

// Initialize time and update every second
updateTime();
setInterval(updateTime, 1000);

// Show notification
function showNotification(message, isError = false) {
    notificationMessage.textContent = message;
    notification.className = 'notification';
    if (isError) {
        notification.classList.add('error');
    }
    
    setTimeout(() => {
        notification.classList.add('hidden');
    }, 3000);
}

// Format currency
function formatCurrency(amount) {
    return parseFloat(amount).toFixed(2);
}

// Render inventory
function renderInventory(items = inventory) {
    inventoryList.innerHTML = '';
    
    if (items.length === 0) {
        inventoryList.innerHTML = '<p>No items in inventory</p>';
        return;
    }
    
    items.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'inventory-item';
        itemElement.innerHTML = `
            <h4>${item.name}</h4>
            <div class="price">$${formatCurrency(item.price)}</div>
            <div class="stock">In Stock: ${item.quantity}</div>
        `;
        
        itemElement.addEventListener('click', () => {
            addToCart(item.id);
        });
        
        inventoryList.appendChild(itemElement);
    });
}

// Render cart
function renderCart() {
    cartItems.innerHTML = '';
    
    if (currentCart.length === 0) {
        cartItems.innerHTML = '<p>Cart is empty</p>';
        cartTotal.textContent = '0.00';
        return;
    }
    
    let total = 0;
    
    currentCart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItemElement = document.createElement('div');
        cartItemElement.className = 'cart-item';
        cartItemElement.innerHTML = `
            <div class="item-info">
                <div><strong>${item.name}</strong></div>
                <div>$${formatCurrency(item.price)} × ${item.quantity}</div>
            </div>
            <div class="item-controls">
                <div class="quantity-control">
                    <button class="quantity-btn minus" data-id="${item.id}">-</button>
                    <input type="number" class="quantity-input" value="${item.quantity}" min="1" data-id="${item.id}">
                    <button class="quantity-btn plus" data-id="${item.id}">+</button>
                </div>
                <button class="remove-btn" data-id="${item.id}">Remove</button>
            </div>
        `;
        
        cartItems.appendChild(cartItemElement);
    });
    
    cartTotal.textContent = formatCurrency(total);
    
    // Add event listeners to quantity buttons and remove buttons
    document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.id);
            updateCartItemQuantity(id, -1);
        });
    });
    
    document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.id);
            updateCartItemQuantity(id, 1);
        });
    });
    
    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('change', (e) => {
            const id = parseInt(e.target.dataset.id);
            const newQuantity = parseInt(e.target.value);
            if (!isNaN(newQuantity) && newQuantity > 0) {
                updateCartItem(id, newQuantity);
            }
        });
    });
    
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.id);
            removeFromCart(id);
        });
    });
}

// Add item to cart
function addToCart(itemId) {
    const item = inventory.find(i => i.id === itemId);
    if (!item) return;
    
    if (item.quantity <= 0) {
        showNotification('Item is out of stock!', true);
        return;
    }
    
    const existingItem = currentCart.find(i => i.id === itemId);
    
    if (existingItem) {
        if (existingItem.quantity >= item.quantity) {
            showNotification('Not enough stock available!', true);
            return;
        }
        existingItem.quantity += 1;
    } else {
        currentCart.push({ ...item, quantity: 1 });
    }
    
    renderCart();
    showNotification(`${item.name} added to cart`);
}

// Update cart item quantity
function updateCartItemQuantity(itemId, change) {
    const item = currentCart.find(i => i.id === itemId);
    if (!item) return;
    
    const inventoryItem = inventory.find(i => i.id === itemId);
    if (!inventoryItem) return;
    
    const newQuantity = item.quantity + change;
    
    if (newQuantity <= 0) {
        removeFromCart(itemId);
        return;
    }
    
    if (newQuantity > inventoryItem.quantity) {
        showNotification('Not enough stock available!', true);
        return;
    }
    
    item.quantity = newQuantity;
    renderCart();
}

// Update cart item to specific quantity
function updateCartItem(itemId, newQuantity) {
    const item = currentCart.find(i => i.id === itemId);
    if (!item) return;
    
    const inventoryItem = inventory.find(i => i.id === itemId);
    if (!inventoryItem) return;
    
    if (newQuantity > inventoryItem.quantity) {
        showNotification('Not enough stock available!', true);
        return;
    }
    
    if (newQuantity <= 0) {
        removeFromCart(itemId);
        return;
    }
    
    item.quantity = newQuantity;
    renderCart();
}

// Remove item from cart
function removeFromCart(itemId) {
    currentCart = currentCart.filter(item => item.id !== itemId);
    renderCart();
}

// Clear cart
function clearCart() {
    currentCart = [];
    renderCart();
    showNotification('Cart cleared');
}

// Checkout
function checkout() {
    if (currentCart.length === 0) {
        showNotification('Cart is empty!', true);
        return;
    }
    
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
    const customerName = document.getElementById('customer-name').value;
    const customerEmail = document.getElementById('customer-email').value;
    
    const customer = customerName ? { name: customerName, email: customerEmail } : null;
    
    const transaction = {
        items: currentCart.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity
        })),
        total: currentCart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        paymentMethod,
        customer
    };
    
    // Send transaction to server
    socket.emit('new-transaction', transaction);
    
    showNotification('Processing transaction...');
}

// Search inventory
function searchInventory() {
    const searchTerm = searchInput.value.toLowerCase();
    if (!searchTerm) {
        renderInventory();
        return;
    }
    
    const filteredItems = inventory.filter(item => 
        item.name.toLowerCase().includes(searchTerm) || 
        item.category.toLowerCase().includes(searchTerm)
    );
    
    renderInventory(filteredItems);
}

// Event listeners
clearCartBtn.addEventListener('click', clearCart);
checkoutBtn.addEventListener('click', checkout);
searchBtn.addEventListener('click', searchInventory);
searchInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
        searchInventory();
    }
});

// Socket event listeners
socket.on('connect', () => {
    connectionStatus.textContent = 'Connected to Head Office';
    connectionStatus.style.color = '#27ae60';
});

socket.on('disconnect', () => {
    connectionStatus.textContent = 'Disconnected from Head Office';
    connectionStatus.style.color = '#e74c3c';
});

socket.on('connection-status', (status) => {
    if (status.connectedToHeadOffice) {
        connectionStatus.textContent = 'Connected to Head Office';
        connectionStatus.style.color = '#27ae60';
    } else {
        connectionStatus.textContent = 'Connecting to Head Office...';
        connectionStatus.style.color = '#f39c12';
    }
});

socket.on('inventory-updated', (newInventory) => {
    inventory = newInventory;
    renderInventory();
    showNotification('Inventory updated');
});

socket.on('cart-updated', (newCart) => {
    currentCart = newCart;
    renderCart();
});

socket.on('transaction-completed', (transaction) => {
    showNotification(`Transaction #${transaction.id} completed successfully! Receipt printing...`);
    currentCart = [];
    renderCart();
    
    // Clear customer info
    document.getElementById('customer-name').value = '';
    document.getElementById('customer-email').value = '';
});

// Initial load
socket.emit('refresh-inventory');

// Initial render
renderCart();