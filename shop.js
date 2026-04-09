const PRODUCTS = {
  apple: { name: "Apple", emoji: "🍏" },
  banana: { name: "Banana", emoji: "🍌" },
  lemon: { name: "Lemon", emoji: "🍋" },
};

function getBasket() {
  try {
    const basket = localStorage.getItem("basket");
    if (!basket) return [];
    const parsed = JSON.parse(basket);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn("Error parsing basket from localStorage:", error);
    return [];
  }
}

function addToBasket(product) {
  const basket = getBasket();
  basket.push(product);
  localStorage.setItem("basket", JSON.stringify(basket));
}

function clearBasket() {
  localStorage.removeItem("basket");
}

function getSmoothieOption() {
  return localStorage.getItem("smoothie") === "true";
}

function setSmoothieOption(enabled) {
  localStorage.setItem("smoothie", enabled ? "true" : "false");
}

function renderBasket() {
  const basket = getBasket();
  const basketList = document.getElementById("basketList");
  const cartButtonsRow = document.querySelector(".cart-buttons-row");
  const smoothieCheck = document.getElementById("smoothieCheck");
  if (!basketList) return;
  basketList.innerHTML = "";
  if (basket.length === 0) {
    basketList.innerHTML = "<li>No products in basket.</li>";
    if (cartButtonsRow) cartButtonsRow.style.display = "none";
    if (smoothieCheck) smoothieCheck.disabled = true;
    return;
  }
  const isSmoothie = getSmoothieOption();
  if (isSmoothie) {
    // Determine flavor
    const uniqueFruits = [...new Set(basket)];
    let flavor;
    if (uniqueFruits.length === 1) {
      flavor = PRODUCTS[uniqueFruits[0]].name + " Smoothie";
    } else {
      flavor = "Multi-flavor Smoothie";
    }
    const li = document.createElement("li");
    li.innerHTML = `<span class='basket-emoji'>🥤</span> <span>${flavor}</span>`;
    basketList.appendChild(li);
  } else {
    basket.forEach((product) => {
      const item = PRODUCTS[product];
      if (item) {
        const li = document.createElement("li");
        li.innerHTML = `<span class='basket-emoji'>${item.emoji}</span> <span>${item.name}</span>`;
        basketList.appendChild(li);
      }
    });
  }
  if (cartButtonsRow) cartButtonsRow.style.display = "flex";
  if (smoothieCheck) {
    smoothieCheck.disabled = false;
    smoothieCheck.checked = isSmoothie;
  }
}

function renderBasketIndicator() {
  const basket = getBasket();
  let indicator = document.querySelector(".basket-indicator");
  if (!indicator) {
    const basketLink = document.querySelector(".basket-link");
    if (!basketLink) return;
    indicator = document.createElement("span");
    indicator.className = "basket-indicator";
    basketLink.appendChild(indicator);
  }
  if (basket.length > 0) {
    const count = getSmoothieOption() ? 1 : basket.length;
    indicator.textContent = count;
    indicator.style.display = "flex";
  } else {
    indicator.style.display = "none";
  }
}

// Call this on page load and after basket changes
if (document.readyState !== "loading") {
  renderBasketIndicator();
} else {
  document.addEventListener("DOMContentLoaded", renderBasketIndicator);
}

// Patch basket functions to update indicator
const origAddToBasket = window.addToBasket;
window.addToBasket = function (product) {
  origAddToBasket(product);
  renderBasketIndicator();
};
const origClearBasket = window.clearBasket;
window.clearBasket = function () {
  origClearBasket();
  renderBasketIndicator();
};
