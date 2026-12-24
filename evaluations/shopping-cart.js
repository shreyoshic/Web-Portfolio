const cartForm = document.querySelector("#cart-form");
const cartItemsBody = document.querySelector("#cart-items");
const cartFeedback = document.querySelector("#cart-feedback");
const cartTotal = document.querySelector("#cart-total");
const clearCartButton = document.querySelector("#clear-cart");
const cart = [];
const formatINR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

function renderCart() {
  cartItemsBody.replaceChildren();

  if (cart.length === 0) {
    const emptyRow = document.createElement("tr");
    const emptyCell = document.createElement("td");
    emptyCell.colSpan = 5;
    emptyCell.textContent = "The cart is empty.";
    emptyRow.appendChild(emptyCell);
    cartItemsBody.appendChild(emptyRow);
  }

  cart.forEach((item, index) => {
    const row = document.createElement("tr");
    const values = [
      item.name,
      formatINR.format(item.price),
      String(item.quantity),
      formatINR.format(item.price * item.quantity),
    ];

    values.forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    const actionCell = document.createElement("td");
    const removeButton = document.createElement("button");
    removeButton.className = "table-action";
    removeButton.type = "button";
    removeButton.dataset.removeIndex = String(index);
    removeButton.textContent = "Remove";
    actionCell.appendChild(removeButton);
    row.appendChild(actionCell);
    cartItemsBody.appendChild(row);
  });

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartTotal.textContent = formatINR.format(total);
  clearCartButton.disabled = cart.length === 0;
}

cartForm.addEventListener("submit", (event) => {
  event.preventDefault();
  cartFeedback.textContent = "";

  try {
    const name = document.querySelector("#item-name").value.trim();
    const price = Number(document.querySelector("#item-price").value);
    const quantity = Number(document.querySelector("#item-quantity").value);

    if (!name) throw new Error("Enter an item name.");
    if (!Number.isFinite(price) || price <= 0) {
      throw new Error("Enter a price greater than zero.");
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Enter a whole-number quantity of at least one.");
    }

    cart.push({ name, price, quantity });
    cartForm.reset();
    document.querySelector("#item-name").focus();
    cartFeedback.textContent = `${name} was added to the cart.`;
    renderCart();
  } catch (error) {
    cartFeedback.textContent = error instanceof Error
      ? error.message
      : "Unable to add this item.";
  }
});

cartItemsBody.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement) || !target.dataset.removeIndex) return;

  cart.splice(Number(target.dataset.removeIndex), 1);
  cartFeedback.textContent = "Item removed from the cart.";
  renderCart();
});

clearCartButton.addEventListener("click", () => {
  cart.length = 0;
  cartFeedback.textContent = "The cart was cleared.";
  renderCart();
});

renderCart();
