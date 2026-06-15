document.addEventListener("DOMContentLoaded", async () => {
    // await loadProductCards();
    await loadShopifyCart();
});

async function loadProductCards() {
  try {
    const slug = window.location.pathname.split("/").pop();
    const searchInputElement = document.getElementById("sg-isShoppableCollectionValue");
   const searchValue = searchInputElement ? searchInputElement.value.trim() : "";
    console.log(searchInputElement,'searchInputElement');
const baseUrl = `https://stgboltonv3-ui-v3-staging.sangria.tech/blogs/shopifyplps/${slug}`;
const url = searchValue ? `${baseUrl}?collectionId=${encodeURIComponent(searchValue)}` : baseUrl;


const response = await fetch(url);
    const productCardHtml = await response.text();
    
    console.log(productCardHtml,'tytyty');
    const tempContainer = document.createElement("div");
    tempContainer.innerHTML = productCardHtml;

    const productCards = tempContainer.querySelectorAll("#sg-engagement-section #sg-shoppable-product-card");
    const isShoppableContainer = document.getElementById("sg-isShoppablePlpContainer");

    if (isShoppableContainer) {
      // productCards.forEach((card, index) => {
      //   const placeholder = document.createElement("div");
      //   placeholder.innerHTML = card.outerHTML;
      //   isShoppableContainer.appendChild(placeholder);

      //   const variantContainer = placeholder.querySelector("#sg-shoppable-variant-selector");
      //   const hiddenInputJson = placeholder.querySelector("#sg-shop-variant-id-values");
      //   const hiddenInput = placeholder.querySelector("#variant-id-input");
      //   const salePrice = placeholder.querySelector("#sg-shoppable-regular-price");

      //   if (variantContainer && hiddenInputJson && hiddenInput && salePrice) {
      //     const selects = variantContainer.querySelectorAll("select");
      //     const variants = JSON.parse(hiddenInputJson.value.replace(/&quot;/g, '"'));

      //     function updateVariantDetails() {
      //       const selectedValues = Array.from(selects).map((select) => select.value);

      //       const matchedVariant = variants.find((variant) => {
      //         const attrValues = Object.values(variant.productAttributes || {});
      //         return selectedValues.every((val) => attrValues.includes(val));
      //       });

      //       console.log(matchedVariant,'matchedVariant');  
      //       const addToCartButton = placeholder.querySelector("#sg-shoppable-add-to-cart-button");
      //       const addToCartLabel = placeholder.querySelector("#sg-add-to-cart-label");

      //       if (matchedVariant) {
      //         hiddenInput.value = matchedVariant.productAttributeId;
      //         salePrice.textContent = "$ " + matchedVariant.price + ".00";

      //         const hasStock = parseInt(matchedVariant.inventoryQuantity) > 0;

      //         if (hasStock) {
      //           addToCartButton.disabled = false;
      //           addToCartButton.classList.remove("opacity-50", "cursor-not-allowed", "bg-gray-400");
      //           addToCartButton.classList.add("bg-black", "hover:bg-gray-800");
      //           addToCartLabel.textContent = "Add To Cart";
      //         } else {
      //           addToCartButton.disabled = true;
      //           addToCartButton.classList.add("opacity-50", "cursor-not-allowed", "bg-gray-400");
      //           addToCartButton.classList.remove("bg-black", "hover:bg-gray-800");
      //           addToCartLabel.textContent = "Out of Stock";
      //         }
      //       } else {
      //         hiddenInput.value = "";
      //         salePrice.textContent = "";
      //         console.log("No matching variant found.");
      //       }
      //     }

      //     selects.forEach((select) => {
      //       select.addEventListener("change", updateVariantDetails);
      //     });

      //     updateVariantDetails(); // Trigger on load
      //   }
      // });
    }

    attachEventListeners();
  } catch (error) {
    console.error("Error loading product cards:", error);
  }
}

let cartItems = [];
let cartTotal = 0;

async function loadShopifyCart() {
  try {
    const response = await fetch("/cart.js");
    const data = await response.json();

    cartItems = data.items.map((item) => ({
      id: item.variant_id.toString(),
      title: item.product_title,
      price: parseFloat(formatPrice(item.original_price)),
      image: item.image,
      quantity: item.quantity,
      variantAttributes: Object.fromEntries(item.options_with_values.map(opt => [opt.name.toLowerCase(), opt.value]))
    }));

    updateCartUI();
  } catch (error) {
    console.error("Error loading Shopify cart:", error);
  }
}

function formatPrice(cents) {
  return (cents / 100).toFixed(2);
}

async function addToCart(product) {
  try {
    const payload = {
      items: [
        {
          id: product.id,
          quantity: product.quantity || 1,
        },
      ],
    };

    const response = await fetch("/cart/add.js", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new Error("Failed to add product to Shopify cart");

    const existing = cartItems.find((item) => item.id === product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      cartItems.push({
        id: product.id,
        title: product.title,
        price: parseFloat(product.price),
        image: product.image,
        quantity: product.quantity || 1,
        variantAttributes: product?.variantAttributes || {}
      });
    }

    updateCartUI();
    openCartDrawer();
  } catch (error) {
    console.error("Error adding to Shopify cart:", error);
  }
}

function updateCartUI() {
  const container = document.getElementById("sg-cart-items");
  const subtotal = document.getElementById("sg-cart-subtotal");

  if (container) {
    container.innerHTML = cartItems.length
      ? ""
      : '<p class="text-center py-8 text-gray-500">Your cart is empty</p>';

    cartItems.forEach((item) => {
      const el = document.createElement("div");
      el.className = "cart-item";

      const attributeHtml = Object.entries(item?.variantAttributes || {})
        .map(
          ([key, value]) =>
            `<p class="text-sm text-gray-700 mt-1 mb-0">${key.charAt(0).toUpperCase() + key.slice(1)}: ${value}</p>`
        )
        .join("");
        
      el.innerHTML = `
        <img src="${item.image}" alt="${item.title}" class="cart-item-image">
        <div class="flex flex-col justify-evenly flex-grow m-4">
          <h4 class="font-medium flex-shrink-0">${item.title}</h4>
          ${attributeHtml}
          <span class="">$ ${item.price.toFixed(2)} </span>
          <div class="flex justify-between items-center">
            <div class="flex items-center border rounded">
              <button class="px-6 py-1 decrease-quantity cursor-pointer" data-id="${item.id}">-</button>
              <span class="px-2">${item.quantity}</span>
              <button class="px-6 py-1 increase-quantity cursor-pointer" data-id="${item.id}">+</button>
            </div>
            <button class="ml-2 remove-item cursor-pointer" data-id="${item.id}">🗑️</button>
          </div>
        </div>
      `;
      container.appendChild(el);
    });

    container.querySelectorAll(".increase-quantity").forEach((btn) =>
      btn.addEventListener("click", () => {
        const item = cartItems.find((i) => i.id === btn.dataset.id);
        if (item) item.quantity += 1;
        updateCartUI();
      })
    );

    container.querySelectorAll(".decrease-quantity").forEach((btn) =>
      btn.addEventListener("click", () => {
        const item = cartItems.find((i) => i.id === btn.dataset.id);
        if (item && item.quantity > 1) item.quantity -= 1;
        updateCartUI();
      })
    );

    container.querySelectorAll(".remove-item").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const id = btn.dataset.id;

        try {
          await fetch("/cart/change.js", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Accept": "application/json",
            },
            body: JSON.stringify({
              id,
              quantity: 0,
            }),
          });

          cartItems = cartItems.filter((i) => i.id !== id);
          updateCartUI();
        } catch (error) {
          console.error("Failed to remove item from cart:", error);
        }
      })
    );
  }

  if (subtotal) {
    cartTotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    subtotal.textContent = `$ ${cartTotal.toFixed(2)} USD`;
  }
}

function attachEventListeners() {
  document.querySelectorAll("#sg-shoppable-add-to-cart-button").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const card = btn.closest("#sg-shoppable-product-card");
      const sizeSelect = card.querySelector("#sg-shoppable-size-selector")?.value;
      const colorSelect = card.querySelector("#sg-shoppable-color-selector")?.value;
      const title = card.querySelector("#sg-shoppable-product-title")?.textContent?.trim();
      const price = card.querySelector("#sg-shoppable-regular-price")?.textContent?.trim()?.replace(/[^d.]/g, "");
      const image = card.querySelector("#sg-shoppable-product-image")?.src;
      const id = card.querySelector('input[name="id"]')?.value;

      const variantAttributes = {};
      const variantSelector = card.querySelector("#sg-shoppable-variant-selector");

      if (variantSelector) {
        const selects = variantSelector.querySelectorAll("select");
        selects.forEach((select) => {
          const attrKey =
            select.getAttribute("data-attr-key") ||
            select.getAttribute("name") ||
            select.getAttribute("id")?.replace("sg-shoppable-", "") ||
            `attribute-${Math.random()}`;

          variantAttributes[attrKey] = select.value;
        });
      }

      console.log("Final variantAttributes:", variantAttributes);

      if (id && title && price && image) {
        console.log("Variant Attributes:", variantAttributes);
        addToCart({ id, title, price, image, quantity: 1, variantAttributes });
      }
    });
  });

  document.querySelectorAll("#sg-view-button").forEach((btn) =>
    btn.addEventListener("click", () => console.log("View product clicked"))
  );

  document.querySelectorAll("#sg-zoom-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const wrapper = btn.closest("#sg-shoppable-image-wrapper");
      if (!wrapper) return;
      wrapper.classList.toggle("zoomed");

      const productCard = btn.closest('[id^="sg-shoppable-product-card-"]');
      if (productCard) {
        productCard.classList.toggle("zoomed")
      }

      const icon = btn.querySelector("svg");
      const zoomIn = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" class="lucide lucide-zoom-in w-5 h-5 text-gray-600"><circle cx="11" cy="11" r="8"></circle><line x1="21" x2="16.65" y1="21" y2="16.65"></line><line x1="11" x2="11" y1="8" y2="14"></line><line x1="8" x2="14" y1="11" y2="11"></line></svg>`;
      const zoomOut = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" class="lucide lucide-zoom-in w-5 h-5 text-gray-600"><circle cx="11" cy="11" r="8"></circle><line x1="21" x2="16.65" y1="21" y2="16.65"></line><line x1="8" x2="14" y1="11" y2="11"></line></svg>`;
      icon.outerHTML = wrapper.classList.contains("zoomed") ? zoomOut : zoomIn;
    });
  });

  const closeBtn = document.getElementById("sg-close-cart");
  if (closeBtn) closeBtn.addEventListener("click", closeCartDrawer);

  const overlay = document.getElementById("sg-cart-overlay");
  if (overlay) {
    overlay.addEventListener("click", closeCartDrawer); // 🆕 Added to close cart when clicking outside
  }
}

function openCartDrawer() {
  document.getElementById("sg-cart-drawer")?.classList.add("open");
  document.getElementById("sg-cart-overlay")?.classList.add("open");
  document.body.classList.add("drawer-open");
}

function closeCartDrawer() {
  document.getElementById("sg-cart-drawer")?.classList.remove("open");
  document.getElementById("sg-cart-overlay")?.classList.remove("open");
  document.body.classList.remove("drawer-open");
}

document.addEventListener("click", async (event) => {
  const viewBtn = event.target.closest("#sg-view-button");
  if (!viewBtn) return;

  const modal = document.getElementById("sg-quick-view-modal");
  const content = document.getElementById("sg-quick-view-content");
  content.innerHTML = "Loading...";

  const card = viewBtn.closest("[id^='sg-shoppable-product-card']");
  if (!card) return;

  try {
    const image = card.querySelector("#sg-shoppable-product-image")?.src;
    const title = card.querySelector("#sg-shoppable-product-title")?.textContent;
    const price = card.querySelector("#sg-shoppable-regular-price")?.textContent;
    const variantId = card.querySelector("#variant-id-input")?.value;
    const desc = card.querySelector("#sg-hidden-description")?.value;
    const productUrl = card.querySelector("#sg-shoppable-product-url")?.href;

    const variantWrapper = card.querySelector("#sg-shoppable-variant-selector");
    const variantSelects = variantWrapper?.querySelectorAll("select") || [];
    const variants = JSON.parse(card.querySelector("#sg-shop-variant-id-values")?.value.replace(/&quot;/g, '"') || "[]");

    const clonedSelectors = [];
    const selectedAttributes = {};

    variantSelects.forEach((select, idx) => {
      const name = select.getAttribute("id") || `attr-${idx}`;
      const cloned = select.cloneNode(true);
      cloned.setAttribute("data-attr-name", name);
      selectedAttributes[name] = cloned.value;
      clonedSelectors.push(cloned);
    });

    content.innerHTML = `
      <div class="w-full md:w-1/2 flex justify-center items-center">
        <img src="${image}" alt="${title}" class="rounded-xl w-full object-cover max-h-[450px]" />
      </div>
      <div class="w-full md:w-1/2 flex flex-col gap-4">
        <a id="sg-shoppable-product-url" target="_blank" rel="noopener noreferrer" class="block" href="${productUrl}">
          <h2 class="text-2xl font-bold">${title}</h2>
        </a>
        <p id="quick-price" class="text-lg font-semibold">${price}</p>
        ${desc ? `<div class="text-xl text-gray-600">${desc}</div>` : ""}
        <label class="block font-medium">Choose options:</label>
        <div id="sg-quick-variant-wrapper" class="space-y-3"></div>
        <div class="flex items-center gap-4 mt-2">
          <label class="font-medium">Qty:</label>
          <div class="flex border rounded w-[100px] overflow-hidden">
            <button class="flex-1 py-1 text-lg font-bold cursor-pointer" id="quick-qty-decrease">−</button>
            <input id="quick-qty" type="number" min="1" value="1" class="w-10 text-center border-l border-r" />
            <button class="flex-1 py-1 text-lg font-bold cursor-pointer" id="quick-qty-increase">+</button>
          </div>
        </div>
        <input type="hidden" name="id" value="${variantId}" id="quick-variant-id-input">
        <button id="sg-quick-add-to-cart" class="mt-4 bg-black text-white py-2 px-4 rounded hover:bg-gray-800 flex justify-center gap-2 items-center">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shopping-bag-icon">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/>
            <path d="M3 6h18"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
          Add To Cart
        </button>
      </div>
    `;

    const wrapper = document.getElementById("sg-quick-variant-wrapper");
    clonedSelectors.forEach((cloned) => {
      wrapper.appendChild(cloned);
    });

    function updateQuickVariant() {
      clonedSelectors.forEach((sel) => {
        const attr = sel.getAttribute("data-attr-name");
        selectedAttributes[attr] = sel.value;
      });

      const matched = variants.find((variant) => {
        const attrValues = Object.values(variant.productAttributes || {});
        return Object.values(selectedAttributes).every((val) => attrValues.includes(val));
      });

      const hasStock = parseInt(matched.inventoryQuantity) > 0;
      if (matched) {
        document.getElementById("quick-variant-id-input").value = matched.productAttributeId;
        document.getElementById("quick-price").textContent = "$ " + matched.price;
        const addToCartButton = document.getElementById("sg-quick-add-to-cart");
        if (hasStock) {
          addToCartButton.disabled = false;
          addToCartButton.classList.remove("opacity-50", "cursor-not-allowed", "bg-gray-400");
          addToCartButton.classList.add("bg-black", "hover:bg-gray-800");
        } else {
          addToCartButton.disabled = true;
          addToCartButton.classList.add("opacity-50", "cursor-not-allowed", "bg-gray-400");
          addToCartButton.classList.remove("bg-black", "hover:bg-gray-800");
        }
      }
    }

    clonedSelectors.forEach((sel) => {
      sel.addEventListener("change", updateQuickVariant);
    });

    updateQuickVariant();

    const qtyInput = document.getElementById("quick-qty");
    document.getElementById("quick-qty-increase").addEventListener("click", () => {
      qtyInput.value = parseInt(qtyInput.value) + 1;
    });

    document.getElementById("quick-qty-decrease").addEventListener("click", () => {
      if (parseInt(qtyInput.value) > 1) qtyInput.value = parseInt(qtyInput.value) - 1;
    });

    document.getElementById("sg-quick-add-to-cart").addEventListener("click", () => {
      const id = document.getElementById("quick-variant-id-input").value;
      const qty = parseInt(qtyInput.value);

      if (!id || qty < 1) return;
      const variantAttributes = {};
      const variantWrapper = document.getElementById("sg-quick-variant-wrapper");

      if (variantWrapper) {
        const selects = variantWrapper.querySelectorAll("select");
        selects.forEach((select) => {
          const attrKey = select.getAttribute("data-attr-key") || select.getAttribute("name") || select.getAttribute("id")?.replace("sg-shoppable-", "") || `attribute-${Math.random()}`;
          variantAttributes[attrKey] = select.value;
        });
      }
      console.log(variantAttributes, 'variantAttributes');

      addToCart({
        id,
        title,
        price: document.getElementById("quick-price").textContent.replace(/[^d.]/g, ""),
        image,
        quantity: qty,
        variantAttributes
      });
    });

    modal.classList.remove("hidden");
  } catch (err) {
    console.error("Quick View error:", err);
    content.innerHTML = "<p>Error loading Quick View.</p>";
  }
});

document.getElementById("sg-quick-view-modal").addEventListener("click", (event) => {
  const modal = document.getElementById("sg-quick-view-modal");
  const content = document.getElementById("sg-quick-view-content");
  const closeBtn = document.getElementById("sg-quick-view-close");

  if (event.target === event.currentTarget || event.target === closeBtn) {
    modal.classList.add("hidden");
    content.innerHTML = "";
  }
});

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("sg-cart-overlay")?.addEventListener("click", closeCartDrawer);
  document.getElementById("sg-close-cart")?.addEventListener("click", closeCartDrawer);
});

window.openCartDrawer = openCartDrawer;
window.closeCartDrawer = closeCartDrawer;
window.addToCart = addToCart;