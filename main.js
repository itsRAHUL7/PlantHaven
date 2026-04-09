/*==================== MOBILE MENU (Sidebar) ====================*/
// We get the elements from the HTML by their ID
const navMenu = document.getElementById('nav-menu');
const navToggle = document.getElementById('nav-toggle');
const navClose = document.getElementById('nav-close');

// When we click the Toggle button, we show the menu
if (navToggle) {
    navToggle.addEventListener('click', function() {
        navMenu.classList.add('show-menu');
    });
}

// When we click the Close button, we hide the menu
if (navClose) {
    navClose.addEventListener('click', function() {
        navMenu.classList.remove('show-menu');
    });
}

/*==================== REMOVE MENU ON MOBILE CLICK ====================*/
// If we click any link inside the menu, the menu should close
const navLinks = document.querySelectorAll('.nav__link');

function closeMenu() {
    const navMenu = document.getElementById('nav-menu');
    navMenu.classList.remove('show-menu');
}

// We go through each link and add a click listener
for (let i = 0; i < navLinks.length; i++) {
    navLinks[i].addEventListener('click', closeMenu);
}

/*==================== SCROLLING EFFECTS ====================*/
// This function adds a shadow to the header when we scroll down
function handleHeaderScroll() {
    const header = document.getElementById('header');
    // If we scroll more than 80px down, add the 'scroll-header' class
    if (window.scrollY >= 80) {
        header.classList.add('scroll-header');
    } else {
        header.classList.remove('scroll-header');
    }
}
window.addEventListener('scroll', handleHeaderScroll);

/*==================== DARK / LIGHT THEME ====================*/
// This part handles the Night Mode / Day Mode
const themeButton = document.getElementById('theme-button');
const darkThemeClass = 'dark-theme';
const sunIcon = 'ri-sun-line';
const moonIcon = 'ri-moon-line';

themeButton.addEventListener('click', function() {
    // Add or remove the dark theme class from the body
    document.body.classList.toggle(darkThemeClass);
    // Change the icon between Sun and Moon
    themeButton.classList.toggle(sunIcon);
    
    // Save the user preference so it stays even if they refresh
    let currentTheme = 'light';
    if (document.body.classList.contains(darkThemeClass)) {
        currentTheme = 'dark';
    }
    localStorage.setItem('selected-theme', currentTheme);
});

/*==================== ANIMATIONS (Scroll Reveal) ====================*/
// This makes elements pop up smoothly when they enter the screen
const observerOptions = {
    threshold: 0.15
};

const observer = new IntersectionObserver(function(entries) {
    for (let i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
            entries[i].target.classList.add('reveal-visible');
        }
    }
}, observerOptions);

/*==================== PRODUCTS DATA ====================*/
// Here we store all our plant information in a list (array)
const productsData = [
    { id: 1, title: 'Exotic Orchid', price: 2499, type: 'floral', img: 'assets/img/orchid.png' },
    { id: 2, title: 'King Protea', price: 2899, type: 'floral', img: 'assets/img/protea.png' },
    { id: 3, title: 'Midnight Calla', price: 1899, type: 'popular', img: 'assets/img/calla.png' },
    { id: 4, title: 'Desert Rose', price: 3299, type: 'popular', img: 'assets/img/rose.png' },
    { id: 5, title: 'Cherry Blossom', price: 1299, type: 'floral', img: 'assets/img/cherry.png' },
    { id: 6, title: 'Royal Peony', price: 3699, type: 'popular', img: 'assets/img/peony.png' }
];

// We use these variables to keep track of the items the user wants to buy
let cart = [];
let orders = [];

/*==================== SHOWING PRODUCTS ON PAGE ====================*/
// This function takes the list above and creates HTML for each plant
function renderProducts(filterType) {
    const productsContainer = document.getElementById('products-container');
    if (!productsContainer) return;
    
    productsContainer.innerHTML = ''; // Start with an empty container
    
    for (let i = 0; i < productsData.length; i++) {
        const product = productsData[i];
        
        // If we are filtering (like "Only Best Sellers"), skip others
        if (filterType !== 'all' && product.type !== filterType) {
            continue; 
        }

        // Create the card for the plant
        const html = `
            <article class="products__card reveal reveal-visible">
                <div class="products__blob"></div>
                <img src="${product.img}" alt="${product.title}" class="products__img">
                <h3 class="products__title">${product.title}</h3>
                <span class="products__price">₹${product.price.toLocaleString('en-IN')}</span>
                <button class="products__button" onclick="addToCart(event, ${product.id})">
                    <i class="ri-shopping-bag-line"></i>
                </button>
            </article>
        `;
        productsContainer.innerHTML += html;
    }
}

/*==================== SHOPPING CART FUNCTIONS ====================*/
// This function runs when you click the "Add to Cart" button (Bag icon)
function addToCart(event, productId) {
    // 1. Find the plant in our data list
    let plantFound;
    for (let i = 0; i < productsData.length; i++) {
        if (productsData[i].id === productId) {
            plantFound = productsData[i];
            break;
        }
    }

    // 2. Check if it is already in the cart
    let alreadyInCart = false;
    for (let j = 0; j < cart.length; j++) {
        if (cart[j].id === productId) {
            cart[j].quantity += 1; // Just increase number
            alreadyInCart = true;
            break;
        }
    }

    // 3. If not in cart, add it as a new item
    if (alreadyInCart === false) {
        // We copy the plant data and add quantity: 1
        const newItem = {
            id: plantFound.id,
            title: plantFound.title,
            price: plantFound.price,
            img: plantFound.img,
            quantity: 1
        };
        cart.push(newItem);
    }

    // 4. Update the visual cart on the screen
    updateCartUI();
    
    // 5. Change icon to a checkmark for a second (Success feedback)
    const buttonElement = event.currentTarget;
    const iconElement = buttonElement.querySelector('i');
    iconElement.className = 'ri-check-line';
    setTimeout(function() {
        iconElement.className = 'ri-shopping-bag-line';
    }, 1000);
}

// This function removes an item from your cart
function removeFromCart(productId) {
    let newCart = [];
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].id !== productId) {
            newCart.push(cart[i]);
        }
    }
    cart = newCart;
    updateCartUI();
}

// This function redraws the Cart Sidebar whenever something changes
function updateCartUI() {
    const cartContainer = document.getElementById('cart-container');
    const cartTotalElement = document.getElementById('cart-total');
    const cartCountElement = document.getElementById('cart-count');
    const cartItemsCountText = document.getElementById('cart-items-count');

    // Calculate total items and total price using simple loop
    let totalCount = 0;
    let totalPrice = 0;
    cartContainer.innerHTML = '';

    for (let i = 0; i < cart.length; i++) {
        const item = cart[i];
        totalCount += item.quantity;
        totalPrice += (item.price * item.quantity);

        const itemHtml = `
            <article class="cart__card">
                <div class="cart__box">
                    <img src="${item.img}" alt="" class="cart__img">
                </div>
                <div class="cart__details">
                    <h3 class="cart__title">${item.title}</h3>
                    <span class="cart__price">₹${item.price.toLocaleString('en-IN')} x ${item.quantity}</span>
                    <div class="cart__amount">
                        <i class="ri-delete-bin-line cart__amount-content" onclick="removeFromCart(${item.id})"></i>
                    </div>
                </div>
            </article>
        `;
        cartContainer.innerHTML += itemHtml;
    }

    // Update the numbers on the screen
    cartCountElement.innerText = totalCount;
    cartItemsCountText.innerText = totalCount + " items";
    cartTotalElement.innerText = "₹" + totalPrice.toLocaleString('en-IN');
}

/*==================== CART SIDEBAR TOGGLE ====================*/
// Opens and Closes the Cart drawer
const cartIconHeader = document.getElementById('cart-shop');
const cartDrawer = document.getElementById('cart');
const cartDrawerClose = document.getElementById('cart-close');

if (cartIconHeader) {
    cartIconHeader.addEventListener('click', function() {
        cartDrawer.classList.add('show-cart');
    });
}
if (cartDrawerClose) {
    cartDrawerClose.addEventListener('click', function() {
        cartDrawer.classList.remove('show-cart');
    });
}

/*==================== CHECKOUT MODAL LOGIC ====================*/
const checkoutOpenBtn = document.getElementById('checkout-btn');
const checkoutScreen = document.getElementById('checkout');
const checkoutCloseBtn = document.getElementById('checkout-close');

if (checkoutOpenBtn) {
    checkoutOpenBtn.addEventListener('click', function() {
        if (cart.length === 0) {
            alert("Your cart is empty! Add some plants first.");
        } else {
            // Calculate total for checkout
            let total = 0;
            for(let i=0; i<cart.length; i++) {
                total += (cart[i].price * cart[i].quantity);
            }
            document.getElementById('checkout-subtotal').innerText = "₹" + total.toLocaleString('en-IN');
            document.getElementById('checkout-total').innerText = "₹" + total.toLocaleString('en-IN');
            checkoutScreen.classList.add('show-checkout');
        }
    });
}
if (checkoutCloseBtn) {
    checkoutCloseBtn.addEventListener('click', function() {
        checkoutScreen.classList.remove('show-checkout');
    });
}

// Payment method switching (UPI or Card)
const payOptions = document.querySelectorAll('.checkout__payment');
const upiBox = document.getElementById('upi-details');
const cardBox = document.getElementById('card-details');

for (let i = 0; i < payOptions.length; i++) {
    payOptions[i].addEventListener('click', function() {
        // Remove 'active' status from all
        for (let j = 0; j < payOptions.length; j++) {
            payOptions[j].classList.remove('active-payment');
        }
        // Add to the clicked one
        this.classList.add('active-payment');
        
        // Show the correct input fields
        const chosen = this.getAttribute('data-payment');
        if (chosen === 'upi') {
            upiBox.style.display = 'block';
            cardBox.style.display = 'none';
        } else {
            upiBox.style.display = 'none';
            cardBox.style.display = 'flex';
        }
    });
}

/*==================== PLACING THE ORDER ====================*/
const confirmOrderBtn = document.getElementById('place-order-btn');
const myOrdersLink = document.getElementById('orders-link');
const ordersSection = document.getElementById('orders');

if (confirmOrderBtn) {
    confirmOrderBtn.addEventListener('click', function() {
        // Calculate order total
        let finalPrice = 0;
        for(let i=0; i<cart.length; i++) {
            finalPrice += (cart[i].price * cart[i].quantity);
        }

        // Create a new order object
        const newOrder = {
            id: "ORD" + Math.floor(Math.random() * 100000),
            items: cart, // Current cart items
            total: finalPrice,
            date: new Date().toLocaleDateString(),
            status: 'Packed'
        };

        // Add to our orders list
        orders.unshift(newOrder); 
        
        // Reset everything
        cart = [];
        updateCartUI();
        checkoutScreen.classList.remove('show-checkout');
        cartDrawer.classList.remove('show-cart');
        
        // Show the orders section
        ordersSection.style.display = 'block';
        redrawOrders();
        ordersSection.scrollIntoView({ behavior: 'smooth' });
        
        // After 10 seconds, set the status to "Reached" automatically
        setTimeout(function() {
            newOrder.status = 'Reached';
            redrawOrders();
        }, 10000);
    });
}

// If you click "My Orders" in the navigation
if (myOrdersLink) {
    myOrdersLink.addEventListener('click', function(event) {
        event.preventDefault();
        ordersSection.style.display = 'block';
        ordersSection.scrollIntoView({ behavior: 'smooth' });
        redrawOrders();
    });
}

function redrawOrders() {
    const ordersContainer = document.getElementById('orders-container');
    if (!ordersContainer) return;

    if (orders.length === 0) {
        ordersContainer.innerHTML = '<p class="orders__empty">You haven\'t placed any orders yet.</p>';
        return;
    }

    ordersContainer.innerHTML = '';
    for (let i = 0; i < orders.length; i++) {
        const order = orders[i];
        
        // Build a list of item names
        let itemsListText = "";
        for (let j = 0; j < order.items.length; j++) {
            itemsListText += "<span>" + order.items[j].title + " (x" + order.items[j].quantity + ")</span>";
        }

        // Check if we show the active green progress bar
        let lineClass = "";
        let reachedClass = "";
        if (order.status === 'Reached') {
            lineClass = "active";
            reachedClass = "active";
        }

        const orderHtml = `
            <div class="orders__card reveal-visible">
                <div class="orders__header">
                    <span>${order.id}</span>
                    <span class="orders__date">${order.date}</span>
                </div>
                <div class="orders__items">${itemsListText}</div>
                <div class="orders__status">
                    <span class="status__dot ${order.status.toLowerCase()}"></span>
                    <span>Status: <strong>${order.status}</strong></span>
                </div>
                <div class="orders__tracker">
                    <div class="tracker__step active">Packed</div>
                    <div class="tracker__line ${lineClass}"></div>
                    <div class="tracker__step ${reachedClass}">Reached</div>
                </div>
                <div class="orders__total">Total: ₹${order.total.toLocaleString('en-IN')}</div>
            </div>
        `;
        ordersContainer.innerHTML += orderHtml;
    }
}

/*==================== PRODUCT FILTER BUTTONS ====================*/
const filterBtns = document.querySelectorAll('.products__filter');

for (let i = 0; i < filterBtns.length; i++) {
    filterBtns[i].addEventListener('click', function() {
        // 1. Remove white background from all buttons
        for (let j = 0; j < filterBtns.length; j++) {
            filterBtns[j].classList.remove('active-filter');
        }
        // 2. Add green background to this one
        this.classList.add('active-filter');
        
        // 3. Show only the plants of this type
        const typeSelected = this.getAttribute('data-filter');
        renderProducts(typeSelected);
    });
}

/*==================== START EVERYTHING ====================*/
document.addEventListener('DOMContentLoaded', function() {
    // Show all products at the start
    renderProducts('all');
    
    // Start watching for scroll animations
    const elementsToReveal = document.querySelectorAll('.reveal');
    for (let i = 0; i < elementsToReveal.length; i++) {
        observer.observe(elementsToReveal[i]);
    }
});
