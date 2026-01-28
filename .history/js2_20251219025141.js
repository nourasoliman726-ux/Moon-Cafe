// ============================Cart Page JavaScript===================================

// Toggle dark mode
function toggleMode() {
    document.body.classList.toggle('dark');
    localStorage.setItem('darkMode', document.body.classList.contains('dark'));
}

// Load dark mode preference
function loadDarkMode() {
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) {
        document.body.classList.add('dark');
    }
}

// Get cart from localStorage
function getCart() {
    return JSON.parse(localStorage.getItem('moonCafeCart') || '[]');
}

// Save cart to localStorage
function saveCart(cart) {
    localStorage.setItem('moonCafeCart', JSON.stringify(cart));
    updateCartBadge();
    renderCart();
}

// Update cart badge
function updateCartBadge() {
    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    const badge = document.getElementById('cartCount');
    if (badge) {
        badge.textContent = totalItems;
        if (totalItems > 0) {
            badge.classList.remove('d-none');
        } else {
            badge.classList.add('d-none');
        }
    }
}

// Update quantity
function updateQuantity(itemId, change) {
    let cart = getCart();
    const item = cart.find(i => i.id === itemId);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        removeFromCart(itemId);
    } else {
        saveCart(cart);
    }
}

// Remove item from cart
function removeFromCart(itemId) {
    let cart = getCart();
    cart = cart.filter(i => i.id !== itemId);
    saveCart(cart);
}

// Clear entire cart
function clearCart() {
    if (confirm('Are you sure you want to clear your cart?')) {
        localStorage.setItem('moonCafeCart', '[]');
        updateCartBadge();
        renderCart();
    }
}

// Calculate totals
function calculateTotals() {
    const cart = getCart();
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.14; // 14% tax
    const total = subtotal + tax;

    return { subtotal, tax, total };
}

// Render cart items
function renderCart() {
    const cart = getCart();
    const container = document.getElementById('cart-items-container');

    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <h3>Your cart is empty</h3>
                <p class="text-light mb-4">Add some delicious items from our menu!</p>
                <a href="index.html#menu" class="btn btn-main">
                    <i class="fas fa-utensils"></i> Browse Menu
                </a>
            </div>
        `;

        // Update summary
        document.getElementById('subtotal').textContent = '$0.00';
        document.getElementById('tax').textContent = '$0.00';
        document.getElementById('total').textContent = '$0.00';

        return;
    }

    // Render cart items
    container.innerHTML = cart.map(item => `
        <div class="cart-item-card">
            <div class="row align-items-center">
                <div class="col-md-2 col-3 text-center">
                    <img src="${item.image}" 
                        alt="${item.name}" 
                        class="img-fluid rounded"
                        style="max-height: 100px; object-fit: cover;"
                        onerror="this.src='img/default.png'">
                </div>
                
                <div class="col-md-4 col-9">
                    <h5 class="mb-1">${item.name}</h5>
                    <p class="text-muted small mb-0">${item.description}</p>
                </div>
                
                <div class="col-md-2 col-4 text-center mt-3 mt-md-0">
                    <p class="mb-0 fw-bold text-primary">$${item.price.toFixed(2)}</p>
                </div>
                
                <div class="col-md-3 col-5 mt-3 mt-md-0">
                    <div class="quantity-control justify-content-center">
                        <button onclick="updateQuantity(${item.id}, -1)" 
                            aria-label="Decrease quantity">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="fw-bold fs-5 mx-2">${item.quantity}</span>
                        <button onclick="updateQuantity(${item.id}, 1)" 
                            aria-label="Increase quantity">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
                
                <div class="col-md-1 col-3 text-end mt-3 mt-md-0">
                    <button class="btn btn-link text-danger" 
                        onclick="removeFromCart(${item.id})"
                        aria-label="Remove item">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    // Update summary
    const { subtotal, tax, total } = calculateTotals();
    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('total').textContent = `$${total.toFixed(2)}`;
}

// Checkout function
function checkout() {
    const cart = getCart();

    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const { total } = calculateTotals();

    if (confirm(`Proceed to checkout?\n\nTotal: $${total.toFixed(2)}`)) {
        alert('Done\n\nYour order has been placed successfully.');
        localStorage.setItem('moonCafeCart', '[]');
        window.location.href = 'index.html';
    }
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => notification.classList.add('show'), 10);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function () {
    loadDarkMode();
    updateCartBadge();
    renderCart();
});