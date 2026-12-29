var products = [];
var cart = [];
var localProducts = [
    { id: 1, name: "Sunrise Mug", category: "Home", description: "A cheerful ceramic mug for your morning ritual.", price: 499, icon: "☕" },
    { id: 2, name: "Everyday Tote", category: "Accessories", description: "A roomy, reusable tote for days on the go.", price: 799, icon: "👜" },
    { id: 3, name: "Soft Glow Candle", category: "Home", description: "A warm, cozy scent to make your space feel yours.", price: 599, icon: "🕯️" },
    { id: 4, name: "Pocket Notebook", category: "Stationery", description: "A handy little place for your next big idea.", price: 299, icon: "📓" },
    { id: 5, name: "Weekend Bottle", category: "Accessories", description: "A sturdy bottle to bring along wherever you go.", price: 899, icon: "🧴" },
    { id: 6, name: "Desk Buddy Planter", category: "Home", description: "A little green touch for your desk or windowsill.", price: 699, icon: "🪴" },
    { id: 7, name: "Color Pop Socks", category: "Accessories", description: "Comfy everyday socks with a brighter side.", price: 349, icon: "🧦" },
    { id: 8, name: "Daily Planner", category: "Stationery", description: "Keep your plans simple and your days on track.", price: 549, icon: "🗓️" },
    { id: 9, name: "Wireless Earbuds", category: "Electronics", description: "Compact earbuds with clear sound and a portable charging case.", price: 2499, icon: "🎧" },
    { id: 10, name: "Smart Watch", category: "Electronics", description: "Track activity, notifications, and your daily routine.", price: 4999, icon: "⌚" },
    { id: 11, name: "Portable Speaker", category: "Electronics", description: "Take big, balanced sound to any room or outing.", price: 1799, icon: "🔊" },
    { id: 12, name: "Classic Sneakers", category: "Fashion", description: "Lightweight everyday sneakers for work and weekends.", price: 2999, icon: "👟" },
    { id: 13, name: "Cotton T-Shirt", category: "Fashion", description: "A soft, breathable essential for everyday wear.", price: 799, icon: "👕" },
    { id: 14, name: "Everyday Watch", category: "Fashion", description: "A simple polished watch for a timeless look.", price: 1499, icon: "⌚" },
    { id: 15, name: "Skincare Gift Set", category: "Beauty", description: "A gentle cleanser, serum, and moisturizer routine.", price: 1299, icon: "🧴" },
    { id: 16, name: "Makeup Palette", category: "Beauty", description: "Versatile everyday shades for a natural or bold look.", price: 999, icon: "💄" },
    { id: 17, name: "Luxury Perfume", category: "Beauty", description: "A fresh floral fragrance with a warm finish.", price: 1899, icon: "🌸" },
    { id: 18, name: "Yoga Mat", category: "Sports", description: "A cushioned, non-slip mat for yoga and stretching.", price: 1499, icon: "🧘" },
    { id: 19, name: "Resistance Bands", category: "Sports", description: "Five resistance levels for flexible at-home workouts.", price: 699, icon: "🏋️" },
    { id: 20, name: "Badminton Racket", category: "Sports", description: "A lightweight racket for quick games and practice.", price: 1199, icon: "🏸" },
    { id: 21, name: "Mystery Novel", category: "Books", description: "A gripping story filled with clues and unexpected turns.", price: 449, icon: "📚" },
    { id: 22, name: "Cookbook", category: "Books", description: "Easy recipes for comforting meals and entertaining.", price: 699, icon: "🍳" },
    { id: 23, name: "Children's Storybook", category: "Books", description: "A colorful illustrated adventure for young readers.", price: 399, icon: "📖" },
    { id: 24, name: "Building Blocks", category: "Toys", description: "Creative building pieces for imaginative play.", price: 1299, icon: "🧱" },
    { id: 25, name: "Robot Toy", category: "Toys", description: "A programmable robot with lights and action modes.", price: 1999, icon: "🤖" },
    { id: 26, name: "Board Game", category: "Toys", description: "A fun strategy game for family and friends.", price: 899, icon: "🎲" },
    { id: 27, name: "Healthy Snack Box", category: "Groceries", description: "A mix of roasted nuts, seeds, and dried fruit.", price: 599, icon: "🥜" },
    { id: 28, name: "Premium Coffee", category: "Groceries", description: "Freshly roasted beans with chocolate and caramel notes.", price: 749, icon: "🫘" },
    { id: 29, name: "Breakfast Cereal", category: "Groceries", description: "Crunchy whole-grain cereal for a quick morning meal.", price: 349, icon: "🥣" },
    { id: 30, name: "Kitchen Tool Set", category: "Kitchen", description: "Useful utensils to make everyday cooking easier.", price: 1099, icon: "🍴" },
    { id: 31, name: "Insulated Lunch Box", category: "Kitchen", description: "Keep lunches fresh while traveling or at work.", price: 1299, icon: "🍱" },
    { id: 32, name: "Pet Food Bowl", category: "Pet Supplies", description: "A sturdy, easy-clean bowl for food or water.", price: 449, icon: "🐾" },
    { id: 33, name: "Car Phone Mount", category: "Automotive", description: "A secure dashboard mount for safer navigation.", price: 699, icon: "🚗" },
    { id: 34, name: "Garden Tool Kit", category: "Garden", description: "Essential hand tools for pots, beds, and balconies.", price: 999, icon: "🌱" }
];

var productList = document.getElementById("product-list");
var shopStatus = document.getElementById("shop-status");
var categoryFilter = document.getElementById("category-filter");
var searchInput = document.getElementById("search-input");
var sortSelect = document.getElementById("sort-products");
var cartItems = document.getElementById("cart-items");
var cartCount = document.getElementById("cart-count");
var cartTotal = document.getElementById("cart-total");
var checkoutStatus = document.getElementById("checkout-status");
var checkoutForm = document.getElementById("checkout-form");

document.getElementById("current-year").textContent = new Date().getFullYear();

function formatPrice(price) {
    return "₹" + Number(price).toLocaleString("en-IN");
}

function loadProducts() {
    if (window.location.protocol === "file:") {
        products = localProducts;
        fillCategories();
        showProducts();
        shopStatus.textContent = "Direct-file mode: products and checkout work here; orders stay in this browser.";
        return;
    }

    fetch("/api/products")
        .then(function (response) {
            if (!response.ok) {
                throw new Error("Could not load products.");
            }
            return response.json();
        })
        .then(function (data) {
            products = data;
            fillCategories();
            showProducts();
            shopStatus.textContent = "";
        })
        .catch(function () {
            products = localProducts;
            fillCategories();
            showProducts();
            shopStatus.textContent = "Server unavailable: showing the built-in product list.";
        });
}

function fillCategories() {
    var categories = [];
    var i;

    for (i = 0; i < products.length; i++) {
        if (categories.indexOf(products[i].category) === -1) {
            categories.push(products[i].category);
        }
    }

    categories.sort();
    for (i = 0; i < categories.length; i++) {
        var option = document.createElement("option");
        option.value = categories[i];
        option.textContent = categories[i];
        categoryFilter.appendChild(option);
    }
}

function showProducts() {
    var searchText = searchInput.value.toLowerCase().trim();
    var selectedCategory = categoryFilter.value;
    var sortChoice = sortSelect.value;
    var shownProducts = [];
    var i;

    for (i = 0; i < products.length; i++) {
        var product = products[i];
        var matchesSearch = product.name.toLowerCase().indexOf(searchText) !== -1 ||
            product.description.toLowerCase().indexOf(searchText) !== -1;
        var matchesCategory = selectedCategory === "all" || product.category === selectedCategory;

        if (matchesSearch && matchesCategory) {
            shownProducts.push(product);
        }
    }

    if (sortChoice === "price-low") {
        shownProducts.sort(function (a, b) { return a.price - b.price; });
    } else if (sortChoice === "price-high") {
        shownProducts.sort(function (a, b) { return b.price - a.price; });
    } else if (sortChoice === "name") {
        shownProducts.sort(function (a, b) { return a.name.localeCompare(b.name); });
    }

    productList.innerHTML = "";
    if (shownProducts.length === 0) {
        shopStatus.textContent = "No products match your search.";
        return;
    }

    shopStatus.textContent = "";
    for (i = 0; i < shownProducts.length; i++) {
        var item = shownProducts[i];
        var card = document.createElement("article");
        card.className = "product-card";
        card.innerHTML =
            '<div class="product-art" aria-hidden="true">' + item.icon + '</div>' +
            '<div class="product-info">' +
                '<p class="product-category">' + item.category + '</p>' +
                '<h3>' + item.name + '</h3>' +
                '<p class="product-description">' + item.description + '</p>' +
                '<div class="product-bottom">' +
                    '<span class="product-price">' + formatPrice(item.price) + '</span>' +
                    '<button class="add-button" type="button" data-product-id="' + item.id + '">Add to cart</button>' +
                '</div>' +
            '</div>';
        productList.appendChild(card);
    }

    var addButtons = productList.querySelectorAll(".add-button");
    for (i = 0; i < addButtons.length; i++) {
        addButtons[i].addEventListener("click", addToCart);
    }
}

function addToCart(event) {
    var productId = Number(event.currentTarget.getAttribute("data-product-id"));
    var i;

    for (i = 0; i < cart.length; i++) {
        if (cart[i].id === productId) {
            cart[i].quantity++;
            showCart();
            return;
        }
    }

    cart.push({ id: productId, quantity: 1 });
    showCart();
}

function changeQuantity(event) {
    var productId = Number(event.currentTarget.getAttribute("data-product-id"));
    var change = Number(event.currentTarget.getAttribute("data-change"));
    var i;

    for (i = 0; i < cart.length; i++) {
        if (cart[i].id === productId) {
            cart[i].quantity += change;
            if (cart[i].quantity <= 0) {
                cart.splice(i, 1);
            }
            break;
        }
    }
    showCart();
}

function showCart() {
    var itemCount = 0;
    var total = 0;
    var i;

    cartItems.innerHTML = "";
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is waiting for something good.</p>';
    }

    for (i = 0; i < cart.length; i++) {
        var product = products.find(function (item) { return item.id === cart[i].id; });
        if (product) {
            itemCount += cart[i].quantity;
            total += product.price * cart[i].quantity;

            var row = document.createElement("div");
            row.className = "cart-item";
            row.innerHTML =
                '<div class="cart-item-art" aria-hidden="true">' + product.icon + '</div>' +
                '<div><h3>' + product.name + '</h3>' +
                '<p class="cart-item-price">' + formatPrice(product.price) + ' each</p></div>' +
                '<div class="quantity-controls">' +
                    '<button type="button" aria-label="Remove one ' + product.name + '" data-product-id="' + product.id + '" data-change="-1">−</button>' +
                    '<span>' + cart[i].quantity + '</span>' +
                    '<button type="button" aria-label="Add one ' + product.name + '" data-product-id="' + product.id + '" data-change="1">+</button>' +
                '</div>';
            cartItems.appendChild(row);
        }
    }

    cartCount.textContent = itemCount;
    cartTotal.textContent = formatPrice(total);

    var quantityButtons = cartItems.querySelectorAll("[data-change]");
    for (i = 0; i < quantityButtons.length; i++) {
        quantityButtons[i].addEventListener("click", changeQuantity);
    }
}

function placeOrder(event) {
    event.preventDefault();
    checkoutStatus.textContent = "";

    if (cart.length === 0) {
        checkoutStatus.textContent = "Add something to your cart before placing an order.";
        return;
    }

    var order = {
        name: document.getElementById("customer-name").value,
        email: document.getElementById("customer-email").value,
        address: document.getElementById("customer-address").value,
        items: cart
    };

    if (window.location.protocol === "file:") {
        placeLocalOrder(order);
        return;
    }

    fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order)
    })
        .then(function (response) {
            return response.json().then(function (data) {
                if (!response.ok) {
                    throw new Error(data.error || "Order could not be placed.");
                }
                return data;
            });
        })
        .then(function (data) {
            checkoutStatus.textContent = "Order #" + data.order_id + " placed! Total: " + formatPrice(data.total) + ". Pay cash on delivery.";
            cart = [];
            showCart();
            checkoutForm.reset();
        })
        .catch(function (error) {
            checkoutStatus.textContent = error.message;
        });
}

function placeLocalOrder(order) {
    var savedOrders;
    var total = 0;
    var i;

    try {
        savedOrders = JSON.parse(localStorage.getItem("fire-it-up-orders") || "[]");
    } catch (error) {
        checkoutStatus.textContent = "Could not read saved orders in this browser. Use start_shop.bat instead.";
        return;
    }

    if (!Array.isArray(savedOrders)) {
        checkoutStatus.textContent = "Saved browser orders are invalid. Use start_shop.bat instead.";
        return;
    }

    for (i = 0; i < order.items.length; i++) {
        var product = products.find(function (item) { return item.id === order.items[i].id; });
        if (product) {
            total += product.price * order.items[i].quantity;
        }
    }

    var localOrder = {
        order_id: "LOCAL-" + Date.now().toString(36).toUpperCase(),
        name: order.name,
        email: order.email,
        address: order.address,
        items: order.items,
        total: total,
        payment_method: "cash_on_delivery",
        status: "pending",
        created_at: new Date().toISOString()
    };
    savedOrders.push(localOrder);

    try {
        localStorage.setItem("fire-it-up-orders", JSON.stringify(savedOrders));
    } catch (error) {
        checkoutStatus.textContent = "Could not save this order in browser storage. Use start_shop.bat instead.";
        return;
    }

    checkoutStatus.textContent = "Order #" + localOrder.order_id + " saved in this browser. Total: " + formatPrice(total) + ". Pay cash on delivery.";
    cart = [];
    showCart();
    checkoutForm.reset();
}

searchInput.addEventListener("input", showProducts);
categoryFilter.addEventListener("change", showProducts);
sortSelect.addEventListener("change", showProducts);
checkoutForm.addEventListener("submit", placeOrder);

loadProducts();
showCart();