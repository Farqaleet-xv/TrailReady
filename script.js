// Load the saved cart when the website opens
let cart = [];

try {
  cart = JSON.parse(localStorage.getItem("trailReadyCart")) || [];
} catch (error) {
  cart = [];
}

const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartButton = document.getElementById("cartButton");
const checkoutButton = document.getElementById("checkoutButton");

// Format prices in Pakistani rupees
function formatPrice(amount) {
  return "Rs. " + amount.toLocaleString("en-PK");
}

// Save cart in the browser
function saveCart() {
  localStorage.setItem("trailReadyCart", JSON.stringify(cart));
}

// Add product to cart
document.querySelectorAll(".add-to-cart").forEach(button => {
  button.addEventListener("click", () => {
    const name = button.dataset.name;
    const price = Number(button.dataset.price);

    const existingProduct = cart.find(item => item.name === name);

    if (existingProduct) {
      existingProduct.quantity++;
    } else {
      cart.push({
        name: name,
        price: price,
        quantity: 1
      });
    }

    saveCart();
    updateCart();

    button.textContent = "Added!";
    setTimeout(() => {
      button.textContent = "Add to Cart";
    }, 900);
  });
});

// Update cart display and total
function updateCart() {
  cartItems.innerHTML = "";

  let total = 0;
  let itemCount = 0;

  if (cart.length === 0) {
    cartItems.innerHTML =
      '<p class="empty-cart">Your cart is currently empty.</p>';
  }

  cart.forEach((item, index) => {
    const itemTotal = item.price * item.quantity;

    total += itemTotal;
    itemCount += item.quantity;

    const row = document.createElement("div");
    row.className = "cart-item";

    row.innerHTML = `
      <div class="cart-item-info">
        <h3>${item.name}</h3>
        <p>${formatPrice(item.price)} each</p>

        <div class="quantity-controls">
          <button type="button" class="quantity-btn"
            data-action="decrease" data-index="${index}"
            aria-label="Decrease quantity">−</button>

          <span class="quantity-value">${item.quantity}</span>

          <button type="button" class="quantity-btn"
            data-action="increase" data-index="${index}"
            aria-label="Increase quantity">+</button>
        </div>
      </div>

      <div class="cart-item-right">
        <strong>${formatPrice(itemTotal)}</strong>

        <button type="button" class="remove-item"
          data-action="remove" data-index="${index}">
          Remove Item
        </button>
      </div>
    `;

    cartItems.appendChild(row);
  });

  cartCount.textContent = cart.length;
  cartTotal.textContent = formatPrice(total);
}

// Handle quantity and removal buttons
cartItems.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const index = Number(button.dataset.index);
  const action = button.dataset.action;

  if (!cart[index]) return;

  if (action === "increase") {
    cart[index].quantity++;
  }

  if (action === "decrease" && cart[index].quantity > 1) {
    cart[index].quantity--;
  }

  if (action === "remove") {
    cart.splice(index, 1);
  }

  saveCart();
  updateCart();
});

// Cart button scrolls to cart section
cartButton.addEventListener("click", () => {
  document.getElementById("cart").scrollIntoView({
    behavior: "smooth"
  });
});

// Checkout button
checkoutButton.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Your shopping cart is empty.");
    return;
  }

  document.getElementById("cart").innerHTML = `
    <div class="section-heading">
      <p class="eyebrow">CHECKOUT</p>
      <h2>Complete Your Order</h2>
      <p>Enter your details to continue.</p>
    </div>

    <form id="checkoutForm" class="checkout-form">
      <label>
        Full Name
        <input type="text" name="name" placeholder="Your full name" required>
      </label>

      <label>
        Phone Number
        <input type="tel" name="phone" placeholder="03XX XXXXXXX" required>
      </label>

      <label>
        Delivery Address
        <textarea name="address" placeholder="Your complete delivery address" required></textarea>
      </label>

      <div class="checkout-total">
        Order Total: <strong>${cartTotal.textContent}</strong>
      </div>

      <button type="submit" class="primary-button">
        Place Order
      </button>
    </form>
  `;

  document.getElementById("checkoutForm").addEventListener("submit", event => {
    event.preventDefault();

    const formData = new FormData(event.target);
    const customerName = formData.get("name");

    document.getElementById("cart").innerHTML = `
      <div class="section-heading">
        <p class="eyebrow">ORDER CONFIRMED</p>
        <h2>Thank You, ${customerName}!</h2>
        <p>Your order has been received. Our team will contact you to confirm delivery.</p>
        <a href="#products" class="primary-button">Continue Shopping</a>
      </div>
    `;

    cart = [];
    saveCart();
    cartCount.textContent = "0";
  });
});

// Product search and category filter
const productSearch = document.getElementById("productSearch");
const categoryFilter = document.getElementById("categoryFilter");

function filterProducts() {
  const searchText = productSearch.value.toLowerCase().trim();
  const selectedCategory = categoryFilter.value.toLowerCase();

  const products = document.querySelectorAll(".product-card");

  products.forEach(card => {
    const productName =
      card.querySelector("h3").textContent.toLowerCase();

    const cardCategory = card.dataset.category;  
    
    const matchesSearch = productName.includes(searchText);

    const matchesCategory = selectedCategory === "all" || cardCategory === selectedCategory;

    card.style.display =
      matchesSearch && matchesCategory ? "" : "none";
  });
}

productSearch.addEventListener("input", filterProducts);
categoryFilter.addEventListener("change", filterProducts);

// Clear filters
document.getElementById("clearFilters").addEventListener("click", () => {
  productSearch.value = "";
  categoryFilter.value = "all";

  filterProducts();
});

// Display saved cart immediately when the website opens
updateCart();