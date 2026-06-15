document.addEventListener("DOMContentLoaded", async () => {
    await loadProductCards();
    await loadShopifyCart();
    await recomendationContent();
});

async function recomendationContent () {
  const url = new URL(window.location.href);
  const pathnameParts = url.pathname.split("/");

  // Get the category value (second-to-last part of the URL path)
  const categoryValue = pathnameParts[pathnameParts.length - 2];
  console.log(categoryValue, 'blog url');

  // Get the slug (last part of the URL path, before any query string)
  const slug = pathnameParts.pop().split("?")[0];

  // Make the API call to fetch data
  const response = await fetch(`https://apiv3-staging.sangria.tech/blog/${categoryValue}/${slug}`, {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
      'x-tenant-identifier': 'stgboltonv3'
    }
  });
  console.log(response,'response');
  const data = await response.json();
  console.log(data?.data?.data,'valuess');

  // Check if the API call was successful
  if (data.success && data?.data?.data?.length > 0) {
    const blogPosts = data?.data?.data;

    const htmlValues = `
      <style>
        #carouselContent {
          scrollbar-width: none;
        }
        #carouselContent::-webkit-scrollbar {
          display: none;
        }
        .gradient-overlay {
          background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.7) 100%);
        }
      </style>
      <div class="w-full mx-auto" id="carousel-container">
        <div class="mb-8">
          <h2 class="text-2xl font-bold mb-4" id="sg-defaultCarousel-heading">Suggested for you</h2>
        </div>

        <div class="relative">
          <button id="prevBtn" class="z-10 absolute -left-6 bottom-1/2 w-12 h-12 rounded-full bg-neutral-100 shadow-md hidden md:flex items-center justify-center transition hover:bg-gray-200">&#8592;</button>

          <div id="carouselContent" class="flex overflow-x-auto overflow-hidden scroll-smooth space-x-4"></div>

          <button id="nextBtn" class="absolute -right-6 bottom-1/2 w-12 h-12 rounded-full bg-neutral-100 shadow-md hidden md:flex items-center justify-center transition hover:bg-gray-200">&#8594;</button>
        </div>

        <div id="dotContainer" class="flex justify-center gap-2 mt-4"></div>
      </div>
    `;
    document.querySelector("#sg-shopable-defaultCarousel-container").innerHTML = htmlValues;
    initCarousel(blogPosts);
  } else {
    console.error("Failed to fetch data or data is missing.");
    document.querySelector("#sg-shopable-defaultCarousel-container").innerHTML = null;
  }
}

function initCarousel(blogPosts) {
  const carouselContent = document.getElementById("carouselContent");
  const dotsContainer = document.getElementById("dotContainer");

  carouselContent.innerHTML = '';

  blogPosts.forEach((post, i) => {
    const card = document.createElement("div");
    card.className = "text-card-foreground shadow w-[288px] h-[296px] md:w-[275.33px] md:h-[286.5px] rounded-xl bg-[#F5F5F5] transition-all duration-300 transform md:scale-100 max-md:scale-90";
    
    const cardLink = document.createElement('a');
    cardLink.href = `dotfashion-dev.myshopify.com/blogs/${post?.category?.slug}/${post.slug}`;
    cardLink.target = "_blank";
    cardLink.className = "block w-[288px] h-[296px] md:w-[275.33px] md:h-[286.5px]"; 

    cardLink.innerHTML = `
      <div class="relative w-full aspect-[4/3]" id="sg-defaultShopableCardWidget-image-container">
        <img id="sg-shopableBlogRecoImg" src="https://d1msew97rp2nin.cloudfront.net/${post?.featuredImage?.image}" alt="${post?.title}" class="object-cover rounded-t-xl">
      </div>
      <div class="p-4 bg-neutral-100" id="sg-defaultCardWidget-content-container">
        <h3 id="sg-defaultShopableCardWidget-content" class="text-base md:text-lg font-semibold leading-tight text-gray-900 line-clamp-2 mt-0 mb-0">${post?.title}</h3>
      </div>
    `;

    card.appendChild(cardLink);
    carouselContent.appendChild(card);

    const dot = document.createElement("button");
    dot.className = `w-2 h-2 rounded-full bg-black/30 transition-all dot-btn`;
    dot.dataset.index = i;
    dotsContainer.appendChild(dot);
  });

  if (dotsContainer.children[0]) {
    dotsContainer.children[0].classList.remove("bg-black/30", "w-2");
    dotsContainer.children[0].classList.add("bg-black", "w-4");
  }

  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");

  const dotButtons = () => document.querySelectorAll(".dot-btn");
  const getCardWidth = () => carouselContent.querySelector("div")?.offsetWidth + 16;

  let currentIndex = 0;
  const totalCards = blogPosts.length;

  function updateDots() {
    dotButtons().forEach((dot, idx) => {
      dot.classList.remove("w-4", "bg-black");
      dot.classList.add("w-2", "bg-black/30");
      if (idx === currentIndex) {
        dot.classList.remove("bg-black/30", "w-2");
        dot.classList.add("w-4", "bg-black");
      }
    });
  }

  prevBtn.addEventListener("click", () => {
    if (currentIndex > 0) {
      currentIndex--;
      carouselContent.scrollTo({ left: currentIndex * getCardWidth(), behavior: "smooth" });
      updateDots();
    }
  });

  nextBtn.addEventListener("click", () => {
    if (currentIndex < totalCards - 1) {
      currentIndex++;
      carouselContent.scrollTo({ left: currentIndex * getCardWidth(), behavior: "smooth" });
      updateDots();
    }
  });

  document.addEventListener("click", (e) => {
    if (e.target.classList.contains("dot-btn")) {
      currentIndex = parseInt(e.target.dataset.index);
      carouselContent.scrollTo({ left: currentIndex * getCardWidth(), behavior: "smooth" });
      updateDots();
    }
  });

  window.addEventListener("resize", () => {
    carouselContent.scrollTo({ left: currentIndex * getCardWidth(), behavior: "smooth" });
  });
}

async function loadProductCards() {
  try {
    const slug = window.location.pathname.split("/").pop();
    const response = await fetch(`https://stgboltonv3-ui-v3-staging.sangria.tech/blogsss/shopify/${slug}`);
    const productCardHtml = await response.text();

    const tempContainer = document.createElement("div");
    tempContainer.innerHTML = productCardHtml;
    for (let i = 1; i <= 11; i++) {
      const card = tempContainer.querySelector(`#sg-shoppable-product-card-${i}`);
      const placeholder = document.getElementById(`sgEngagement${i}`);

      if (card && placeholder) {
        placeholder.innerHTML = "";
        placeholder.appendChild(card);

        const variantContainer = card.querySelector("#sg-shoppable-variant-selector");
        const hiddenInputJson = card.querySelector("#sg-shop-variant-id-values");
        const hiddenInput = card.querySelector("#variant-id-input");
        const salePrice = card.querySelector("#sg-shoppable-regular-price");

        if (variantContainer && hiddenInputJson && hiddenInput && salePrice) {
          const selects = variantContainer.querySelectorAll("select");
          const variants = JSON.parse(hiddenInputJson.value.replace(/&quot;/g, '"'));

          function updateVariantDetails() {
            const selectedValues = Array.from(selects).map((select) => select.value);
            console.log(variants,'selectedValues');
            const matchedVariant = variants.find((variant) => {
              const attrValues = Object.values(variant.productAttributes || {});
              return selectedValues.every((val) => attrValues.includes(val));
            });

            const addToCartButton = card.querySelector("#sg-shoppable-add-to-cart-button");
            const addToCartLabel = card.querySelector("#sg-add-to-cart-label");

            if (matchedVariant) {
              hiddenInput.value = matchedVariant.productAttributeId;
              salePrice.textContent = "$ " + matchedVariant.price + ".00";
              console.log(`Updated variant id: ${matchedVariant.productAttributeId}, price: ${matchedVariant.price}`);

              const isActive = matchedVariant.status === "ACTIVE";
              const hasStock = parseInt(matchedVariant.inventoryQuantity) > 0;

              if (isActive && hasStock) {
                addToCartButton.disabled = false;
                addToCartButton.classList.remove("opacity-50", "cursor-not-allowed", "bg-gray-400");
                addToCartButton.classList.add("bg-black", "hover:bg-gray-800");
                addToCartLabel.textContent = "Add To Cart";
              } else {
                addToCartButton.disabled = true;
                addToCartButton.classList.add("opacity-50", "cursor-not-allowed", "bg-gray-400");
                addToCartButton.classList.remove("bg-black", "hover:bg-gray-800");
                addToCartLabel.textContent = "Add To Cart";
              }
            } else {
              hiddenInput.value = "";
              salePrice.textContent = "";
              console.log("No matching variant found.");
            }
          }

          selects.forEach((select) => {
            select.addEventListener("change", updateVariantDetails);
          });

          updateVariantDetails();
        }
      } else if (!card) {
        break;
      }
    }

    tempContainer.querySelectorAll("script").forEach((script) => {
      const newScript = document.createElement("script");
      if (script.src) {
        newScript.src = script.src;
      } else {
        newScript.textContent = script.textContent;
      }
      document.body.appendChild(newScript);
    });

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
    console.log("dataaaaaaaaaa..........................",data);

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
        variantAttributes:product?.variantAttributes || {}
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
  console.log(cartItems,'cartItems');
    cartItems.forEach((item) => {
      const el = document.createElement("div");
      el.className = "cart-item";
      console.log(item,'item')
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
          <span class="">$${item.price.toFixed(2)} </span>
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
    subtotal.textContent = `$${cartTotal.toFixed(2)} USD`;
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
        console.log("test 7")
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
    overlay.addEventListener("click", closeCartDrawer);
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

window.openCartDrawer = openCartDrawer;
window.closeCartDrawer = closeCartDrawer;
window.addToCart = addToCart;