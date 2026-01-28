// ============================Noura===================================
function toggleMode() {
    document.body.classList.toggle('dark');
}


// ____________________________________________________________________
// ============================Mohy===================================
/* ===================== MENU MODULE ===================== */
const app = (function () {

    /* ===================== STATE ===================== */
    let menuData = {};
    const sliderIndex = {};

    /* ===================== LOAD MENU JSON ===================== */
    async function loadMenu() {
        try {
            const res = await fetch("menu.json");
            menuData = await res.json();
            renderMenu();
            updateSliderButtons();
        } catch (err) {
            console.error("Failed to load menu.json", err);
        }
    }

    /* ===================== HELPERS ===================== */
    const sanitizeId = (str) => str.replace(/\s/g, '');

    const getAllItems = () => Object.values(menuData).flat();

    const findItemById = (id) => getAllItems().find(i => i.id === id);

    /* ===================== CART FUNCTIONS (for external cart page) ===================== */
    
    // Add item to cart and save in localStorage
    function addToCart(itemId) {
        const item = findItemById(itemId);
        if (!item) return;

        // Get existing cart from localStorage
        let cart = JSON.parse(localStorage.getItem('moonCafeCart') || '[]');
        
        // Check if item already exists
        const existingItem = cart.find(i => i.id === itemId);
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({ ...item, quantity: 1 });
        }

        // Save back to localStorage
        localStorage.setItem('moonCafeCart', JSON.stringify(cart));
        
        // Update badge
        updateCartBadge();
        
        // Show notification
        showNotification(`${item.name} added to cart!`);
    }

    // Update cart badge count
    function updateCartBadge() {
        const cart = JSON.parse(localStorage.getItem('moonCafeCart') || '[]');
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        const badge = document.getElementById('cart-badge');
        if (badge) {
            badge.textContent = totalItems;
            if (totalItems > 0) {
                badge.classList.remove('d-none');
            } else {
                badge.classList.add('d-none');
            }
        }

        // Update navbar badge too
        const navBadge = document.getElementById('cartCount');
        if (navBadge) {
            navBadge.textContent = totalItems;
            if (totalItems > 0) {
                navBadge.classList.remove('d-none');
            } else {
                navBadge.classList.add('d-none');
            }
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

    /* ===================== RENDER MENU ===================== */
    function renderMenu() {
        const container = document.getElementById("menu-container");
        if (!container) return;
        
        container.innerHTML = "";

        for (const [category, items] of Object.entries(menuData)) {
            if (!items.length) continue;

            const sliderId = sanitizeId(category);

            const section = document.createElement("div");
            section.className = "menu-section mb-5";
            section.innerHTML = `
                <h2 class="section-title">${category}</h2>

                <div class="slider-wrapper">
                    <button class="slider-btn left" 
                        onclick="app.slide('${sliderId}', -1)"
                        aria-label="Previous ${category}">
                        <i class="fas fa-chevron-left"></i>
                    </button>

                    <div class="slider-container">
                        <div class="slider-track" id="track-${sliderId}">
                            ${items.map(item => `
                                <div class="slider-item">
                                    <div class="card menu-card">
                                        <img src="${item.image}" 
                                            alt="${item.name}"
                                            onerror="this.src='img/default.png'"
                                            loading="lazy">
                                        <div class="card-body text-center">
                                            <h5 class="menu-item-name">${item.name}</h5>
                                            <p class="menu-item-description">${item.description}</p>
                                            <p class="menu-item-price">$${item.price.toFixed(2)}</p>
                                            <button class="btn btn-add-cart"
                                                onclick="app.addToCart(${item.id})"
                                                aria-label="Add ${item.name} to cart">
                                                <i class="fas fa-plus"></i> Add to Cart
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            `).join("")}
                        </div>
                    </div>

                    <button class="slider-btn right" 
                        onclick="app.slide('${sliderId}', 1)"
                        aria-label="Next ${category}">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            `;
            container.appendChild(section);
        }
    }

    /* ===================== SLIDER ===================== */
    function slide(id, dir) {
        const track = document.getElementById(`track-${id}`);
        if (!track) return;

        const item = track.children[0];
        if (!item) return;
        
        const itemWidth = item.offsetWidth;
        const gap = 20;
        const containerWidth = track.parentElement.offsetWidth;
        const visible = Math.floor(containerWidth / (itemWidth + gap)) || 1;

        // Initialize slider index if doesn't exist
        if (typeof sliderIndex[id] === 'undefined') {
            sliderIndex[id] = 0;
        }

        sliderIndex[id] += dir;

        // Prevent going out of bounds
        if (sliderIndex[id] < 0) {
            sliderIndex[id] = 0;
        }
        
        const maxIndex = Math.max(0, track.children.length - visible);
        if (sliderIndex[id] > maxIndex) {
            sliderIndex[id] = maxIndex;
        }

        // Apply transform
        track.style.transform = `translateX(-${sliderIndex[id] * (itemWidth + gap)}px)`;

        // Update button states
        updateSliderButtons();
    }

    function updateSliderButtons() {
        for (const category of Object.keys(menuData)) {
            const id = sanitizeId(category);
            const track = document.getElementById(`track-${id}`);
            if (!track || !track.children.length) continue;

            const wrapper = track.closest(".slider-wrapper");
            if (!wrapper) continue;

            const left = wrapper.querySelector(".slider-btn.left");
            const right = wrapper.querySelector(".slider-btn.right");
            if (!left || !right) continue;

            // Initialize index if needed
            if (typeof sliderIndex[id] === 'undefined') {
                sliderIndex[id] = 0;
            }

            // Disable left button if at start
            left.disabled = sliderIndex[id] === 0;

            // Calculate visible items
            const itemWidth = track.children[0]?.offsetWidth || 0;
            const gap = 20;
            const containerWidth = track.parentElement?.offsetWidth || 0;
            const visible = Math.floor(containerWidth / (itemWidth + gap)) || 1;

            // Disable right button if at end
            const maxIndex = Math.max(0, track.children.length - visible);
            right.disabled = sliderIndex[id] >= maxIndex;
        }
    }

    /* ===================== INIT ===================== */
    // Load menu on page load
    loadMenu();
    
    // Update cart badge on page load
    updateCartBadge();
    
    // Update slider buttons on window resize
    window.addEventListener("resize", () => {
        // Reset all slider positions on resize
        for (const id of Object.keys(sliderIndex)) {
            sliderIndex[id] = 0;
            const track = document.getElementById(`track-${id}`);
            if (track) {
                track.style.transform = 'translateX(0)';
            }
        }
        updateSliderButtons();
    });

    /* ===================== EXPORT ===================== */
    return {
        slide,
        addToCart,
        findItemById,
        updateCartBadge
    };

})();

// ============================Gallery Zoom Effect===================================
document.addEventListener('DOMContentLoaded', function() {
    const galleryImages = document.querySelectorAll('.imgss');
    
    galleryImages.forEach(img => {
        img.addEventListener('click', function() {
            this.classList.toggle('zoomed');
        });
    });
    
    // Check if user is logged in and update navbar
    updateUserNav();
});

// ============================User Session Management===================================
function updateUserNav() {
    const currentUser = localStorage.getItem("moonCafeCurrentUser");
    const signinLink = document.querySelector('a[href="signin.html"]');
    
    if (currentUser && signinLink) {
        signinLink.innerHTML = `
            <i class="fas fa-user-circle"></i> ${currentUser}
        `;
        
        // Add logout option on click
        signinLink.onclick = function(e) {
            e.preventDefault();
            if (confirm('Do you want to logout?')) {
                localStorage.removeItem("moonCafeCurrentUser");
                window.location.reload();
            }
        };
    }
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem("moonCafeCurrentUser");
        window.location.href = 'index.html';
    }
}