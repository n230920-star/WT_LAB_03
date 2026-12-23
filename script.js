"use strict";

// ---------- Global scope and configuration ----------
const CANTEEN_NAME = "Campus Canteen";
const GST_RATE = 0.05;
const DISCOUNT_RATE = 0.10;
const DISCOUNT_MIN = 300;

const foods = [
  { name: "Veg Fried Rice", price: 80, category: "meals", info: "Wok-tossed rice with vegetables." },
  { name: "Chicken Biryani", price: 150, category: "meals", info: "Spiced rice with chicken." },
  { name: "Masala Dosa", price: 60, category: "snacks", info: "Crisp dosa with potato filling." },
  { name: "Sandwich", price: 50, category: "snacks", info: "Grilled vegetable sandwich." },
  { name: "Fresh Juice", price: 40, category: "drinks", info: "Seasonal fruit juice." }
];

let cart = {};          // { foodIndex: quantity }
let customerName = "";
let orderId = 100;

const $ = (id) => document.getElementById(id);

// Show a message in an output box and in the console
function log(boxId, message) {
  console.log(message);
  const box = $(boxId);
  box.textContent += message + "\n";
  box.scrollTop = box.scrollHeight;
}

// ---------- Module 1: Variables and scope ----------
function exploreScope() {
  $("scopeOut").textContent = "";
  const item = "Masala Dosa";           // function scope
  const price = 60;
  let quantity = 2;
  var note = "first declaration";
  var note = "var can be redeclared";   // allowed only with var
  quantity = 3;                         // let can be reassigned

  log("scopeOut", `Global scope: ${CANTEEN_NAME}`);
  log("scopeOut", `Function scope: ${item}, ₹${price} x ${quantity}`);
  log("scopeOut", `var: ${note}`);

  if (quantity > 0) {
    let discount = 50;                  // block scope
    const gst = 5;
    var visibleOutside = "var ignores block scope";
    log("scopeOut", `Inside block: discount=${discount}, gst=${gst}`);
  }
  log("scopeOut", visibleOutside);
  log("scopeOut", `Outside block: typeof discount = ${typeof discount}`);

  try {
    const fixed = 5;
    fixed = 10;
  } catch (error) {
    log("scopeOut", `const reassignment: ${error.name}`);
  }

  function showTotal() {                // lexical scope
    log("scopeOut", `Lexical scope: inner function sees total ₹${price * quantity}`);
  }
  showTotal();
}

// ---------- Module 2: Functions ----------
function calculateTotal(price, quantity) {          // declaration, parameters, return
  return price * quantity;
}
const calculateGST = function (amount) {            // function expression
  return amount * GST_RATE;
};
const calculateDiscount = (amount) =>               // arrow function
  amount >= DISCOUNT_MIN ? amount * DISCOUNT_RATE : 0;

function welcome() {                                // no parameters, no return
  log("funcOut", `Welcome to ${CANTEEN_NAME}`);
}

(function () {                                      // IIFE: initializes the app
  console.log(`${CANTEEN_NAME} application initialized`);
})();

$("declBtn").addEventListener("click", () => {
  welcome();
  log("funcOut", `Declaration: calculateTotal(100, 2) = ${calculateTotal(100, 2)}`);
});
$("exprBtn").addEventListener("click", () => log("funcOut", `Expression: GST on ₹500 = ₹${calculateGST(500)}`));
$("arrowBtn").addEventListener("click", () => log("funcOut", `Arrow: discount on ₹500 = ₹${calculateDiscount(500)}`));
$("anonBtn").addEventListener("click", function () {   // anonymous callback
  log("funcOut", "Anonymous function ran as a click callback");
});
$("iifeBtn").addEventListener("click", () => {
  (function (name) { log("funcOut", `IIFE ran immediately for ${name}`); })(CANTEEN_NAME);
});
$("scopeBtn").addEventListener("click", exploreScope);

// ---------- Food menu (created dynamically) ----------
foods.forEach((food, index) => {
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `<h3>${food.name}</h3><p>₹${food.price}</p><button id="add${index}">Add to Cart</button>`;
  card.addEventListener("mouseover", () => card.classList.add("hover"));
  card.addEventListener("mouseout", () => card.classList.remove("hover"));
  card.addEventListener("dblclick", (event) => {
    if (event.target.tagName !== "BUTTON") {
      $("details").textContent = `${food.name}: ${food.info}`;
    }
  });
  card.querySelector("button").addEventListener("click", () => addToCart(index, 1));
  $("foodList").appendChild(card);
});

function filterFoods() {
  const text = $("search").value.trim().toLowerCase();
  const category = $("category").value;
  [...$("foodList").children].forEach((card, i) => {
    const match = foods[i].name.toLowerCase().includes(text) &&
      (category === "all" || foods[i].category === category);
    card.hidden = !match;
  });
}
$("search").addEventListener("input", filterFoods);
$("search").addEventListener("keyup", (e) => console.log("Search keyup:", e.target.value));
$("category").addEventListener("change", filterFoods);

// ---------- Shopping cart ----------
function addToCart(index, quantity) {
  cart[index] = (cart[index] || 0) + quantity;
  updateCart();
  $("status").textContent = `${foods[index].name} added to cart`;
}

function setQuantity(index, quantity) {
  if (quantity > 0) cart[index] = Math.floor(quantity);
  else delete cart[index];
  updateCart();
}

function getBill() {
  const subtotal = Object.entries(cart)
    .reduce((sum, [i, qty]) => sum + calculateTotal(foods[i].price, qty), 0);
  const discount = calculateDiscount(subtotal);
  const gst = calculateGST(subtotal - discount);
  return { subtotal, discount, gst, total: subtotal - discount + gst };
}

function updateCart() {
  $("cart").innerHTML = Object.entries(cart).map(([i, qty]) => `
    <tr>
      <td>${foods[i].name}</td><td>₹${foods[i].price}</td>
      <td><button data-id="${i}" data-step="-1" aria-label="Decrease">−</button>
          <input type="number" min="0" value="${qty}" data-id="${i}" aria-label="Quantity">
          <button data-id="${i}" data-step="1" aria-label="Increase">+</button></td>
      <td>₹${calculateTotal(foods[i].price, qty)}</td>
      <td><button class="danger" data-id="${i}" data-remove>Remove</button></td>
    </tr>`).join("") || `<tr><td colspan="5">Your cart is empty. Add a food item above.</td></tr>`;

  $("cartCount").textContent = Object.values(cart).reduce((a, b) => a + b, 0);
  const bill = getBill();
  $("bill").innerHTML = `Subtotal: ₹${bill.subtotal.toFixed(2)}<br>
    Discount (10% on ₹${DISCOUNT_MIN} or more): −₹${bill.discount.toFixed(2)}<br>
    GST (5%): ₹${bill.gst.toFixed(2)}<br><b>Total: ₹${bill.total.toFixed(2)}</b>`;
  $("cart").dispatchEvent(new Event("itemAdded"));      // notify cart change
}

$("cart").addEventListener("click", (e) => {
  const { id, step } = e.target.dataset;
  if (step) setQuantity(id, cart[id] + Number(step));
  else if ("remove" in e.target.dataset) setQuantity(id, 0);
});
$("cart").addEventListener("change", (e) => setQuantity(e.target.dataset.id, Number(e.target.value)));
$("cart").addEventListener("itemAdded", () => console.log("Cart updated", cart));

// ---------- Orders and popup boxes ----------
function askName() {
  const name = prompt("Enter your name:", customerName || $("custName").value);
  if (!name || !name.trim()) return false;
  customerName = name.trim();
  $("custName").value = customerName;
  $("customerDisplay").textContent = `Customer: ${customerName}`;
  return true;
}

function placeOrder() {
  if (Object.keys(cart).length === 0) {
    alert("Your cart is empty. Add an item first.");
    return;
  }
  const bill = getBill();
  if (!confirm(`Do you want to place the order for ₹${bill.total.toFixed(2)}?`)) {
    log("popupOut", "Order cancelled");
    return;
  }
  if (!askName()) {
    log("popupOut", "Order not placed: name is required");
    return;
  }
  orderId += 1;
  const lines = Object.entries(cart).map(([i, qty]) =>
    `${foods[i].name} x ${qty} = ₹${calculateTotal(foods[i].price, qty)}`);
  $("receipt").style.whiteSpace = "pre-line";
  $("receipt").textContent = [`Final bill, order #${orderId}`, `Customer: ${customerName}`, ...lines,
    `Discount: ₹${bill.discount.toFixed(2)}`, `GST: ₹${bill.gst.toFixed(2)}`,
    `Total paid: ₹${bill.total.toFixed(2)}`].join("\n");
  document.dispatchEvent(new CustomEvent("orderPlaced", { detail: { orderId, status: "Success" } }));
  alert(`Order #${orderId} placed successfully, ${customerName}!`);
  cart = {};
  updateCart();
}

document.addEventListener("orderPlaced", (e) => {
  $("status").textContent = `Order #${e.detail.orderId}: ${e.detail.status}`;
  log("triggerOut", `orderPlaced received: order #${e.detail.orderId}, ${e.detail.status}`);
});

$("alertBtn").addEventListener("click", () => alert("Order placed successfully!"));
$("confirmBtn").addEventListener("click", placeOrder);
$("promptBtn").addEventListener("click", () => {
  log("popupOut", askName() ? `Name saved: ${customerName}` : "No name entered");
});

// ---------- Module 3: Events ----------
const pad = $("pad");
["click", "dblclick", "mouseover", "mouseout", "mousedown", "mouseup"].forEach((type) =>
  pad.addEventListener(type, () => log("eventOut", `Mouse event: ${type}`)));
pad.addEventListener("mousedown", () => pad.style.background = "#dcebd9");
pad.addEventListener("mouseup", () => pad.style.background = "");
pad.addEventListener("mousemove", (e) => pad.textContent = `Pointer at x=${e.offsetX}, y=${e.offsetY}`);

document.addEventListener("keydown", (e) => log("eventOut", `keydown: ${e.key}`));
$("keyInput").addEventListener("keyup", (e) => log("eventOut", `keyup: ${e.key}`));

const nameBox = $("custName");
nameBox.addEventListener("focus", () => {
  nameBox.classList.add("focused");
  log("eventOut", "Form event: focus");
});
nameBox.addEventListener("blur", () => {
  nameBox.classList.remove("focused");
  const empty = !nameBox.value.trim();
  nameBox.classList.toggle("invalid", empty);
  $("nameError").textContent = empty ? "Enter your name" : "";
  log("eventOut", "Form event: blur");
});
$("orderForm").addEventListener("submit", (e) => {
  e.preventDefault();
  log("eventOut", "Form event: submit");
  placeOrder();
});

$("mouseBtn").addEventListener("click", () => {
  pad.dispatchEvent(new MouseEvent("mouseover"));
  pad.click();
  log("eventOut", "Now try the mouse test pad yourself.");
});
$("keyBtn").addEventListener("click", () => {
  $("keyInput").focus();
  log("eventOut", "Press any key.");
});
$("formBtn").addEventListener("click", () => {
  nameBox.focus({ preventScroll: true });
  nameBox.blur();
});

// Window and document events
document.addEventListener("DOMContentLoaded", () => console.log("DOMContentLoaded: page is ready"));
window.addEventListener("load", () => $("status").textContent = "Page loaded. Welcome!");
window.addEventListener("resize", () => $("status").textContent = `Window width: ${window.innerWidth}px`);
window.addEventListener("scroll", () => $("topBtn").hidden = window.scrollY < 300);
$("topBtn").addEventListener("click", () => window.scrollTo({ top: 0 }));
document.querySelectorAll("button").forEach((btn) => {
  btn.addEventListener("mousedown", () => btn.classList.add("pressed"));
  btn.addEventListener("mouseup", () => btn.classList.remove("pressed"));
  btn.addEventListener("mouseout", () => btn.classList.remove("pressed"));
});

// ---------- Module 4: Event handling and triggers ----------
function showInline() {                               // used by onclick="" in HTML
  log("triggerOut", "Inline event handler executed");
}
$("propBtn").onclick = function () {
  log("triggerOut", "DOM property handler executed");
};
function showWelcome() {
  log("triggerOut", "Welcome! (this listener can be removed)");
}
$("welcomeBtn").addEventListener("click", showWelcome);
$("removeBtn").addEventListener("click", () => {
  $("welcomeBtn").removeEventListener("click", showWelcome);
  log("triggerOut", "Listener removed. The Welcome button no longer responds.");
});
$("triggerBtn").addEventListener("click", () => {
  $("cart").dispatchEvent(new Event("itemAdded"));
  log("triggerOut", "dispatchEvent(): itemAdded sent to the cart");
});
$("autoBtn").addEventListener("click", () => {
  $("add0").click();
  log("triggerOut", `click(): ${foods[0].name} added automatically`);
});
$("customBtn").addEventListener("click", () => {
  document.dispatchEvent(new CustomEvent("orderPlaced", { detail: { orderId: 101, status: "Success (demo)" } }));
});

updateCart();
