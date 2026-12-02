// app.js - Craver Food Delivery Application Engine

class CraverApp {
  constructor() {
    this.currentView = 'explore';
    this.restaurants = RESTAURANTS_DATA;
    this.selectedRestaurant = null;
    this.currentCategory = 'All';
    this.activeFilter = 'all';
    
    // Saved addresses & current selection
    this.savedAddresses = SAVED_ADDRESSES;
    this.currentAddress = this.savedAddresses[0];

    // Cart state
    this.cart = [];
    this.cartRestaurantId = null;
    this.appliedCoupon = null;
    this.driverTip = 0;

    // Active order tracking state
    this.activeOrder = null;
    this.autoAdvanceTimer = null;
    this.isAutoAdvance = true;

    // Leaflet map instances
    this.map = null;
    this.driverMarker = null;
    this.restMarker = null;
    this.customerMarker = null;
    this.routePolyline = null;
    this.driverRouteWaypoints = [];
    this.currentWaypointIndex = 0;

    // Orders history list
    this.ordersHistory = [];
    this.currentOrdersTab = 'all';

    // Phone call simulation
    this.callTimerInterval = null;
    this.callSeconds = 0;

    // Chatbot state
    this.isChatbotOpen = false;

    // Load persisted state or sample order
    this.init();
  }

  init() {
    this.loadState();
    this.renderCategories();
    this.renderRestaurants();
    this.updateCartUI();
    this.updateAddressNavUI();
    this.updateOrdersBadge();

    // If no active order exists, let's create a realistic active order so the user immediately gets to test the tracking, stages, and driver lock/unlock!
    if (!this.activeOrder && this.ordersHistory.length === 0) {
      this.createDemoOrder();
    } else if (this.activeOrder) {
      document.getElementById('nav-track-btn').classList.remove('hidden');
      document.getElementById('nav-track-btn').classList.add('flex');
    }
  }

  // ================= STORAGE & PERSISTENCE =================
  saveState() {
    try {
      const state = {
        cart: this.cart,
        cartRestaurantId: this.cartRestaurantId,
        appliedCoupon: this.appliedCoupon,
        driverTip: this.driverTip,
        activeOrder: this.activeOrder,
        ordersHistory: this.ordersHistory,
        currentAddress: this.currentAddress
      };
      localStorage.setItem('craver_app_state', JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save to localStorage', e);
    }
  }

  loadState() {
    try {
      const saved = localStorage.getItem('craver_app_state');
      if (saved) {
        const state = JSON.parse(saved);
        if (state.cart) this.cart = state.cart;
        if (state.cartRestaurantId) this.cartRestaurantId = state.cartRestaurantId;
        if (state.appliedCoupon) this.appliedCoupon = state.appliedCoupon;
        if (state.driverTip !== undefined) this.driverTip = state.driverTip;
        if (state.activeOrder) this.activeOrder = state.activeOrder;
        if (state.ordersHistory) this.ordersHistory = state.ordersHistory;
        if (state.currentAddress) this.currentAddress = state.currentAddress;
      }
    } catch (e) {
      console.warn('Could not parse saved state', e);
    }
  }

  // Demo active order for instant out-of-the-box exploration
  createDemoOrder() {
    const rest = this.restaurants[0]; // Bella Napoli
    const driver = DELIVERY_PARTNERS[0]; // Alex Martinez
    const now = new Date();
    const placedTimeStr = this.formatTime(now);

    this.activeOrder = {
      id: "CRV-" + Math.floor(10000 + Math.random() * 90000),
      restaurant: rest,
      driver: driver,
      address: this.currentAddress,
      placedTime: placedTimeStr,
      placedDate: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      currentStage: 3, // Starts at Stage 3: Food is getting prepared!
      estimatedMinutes: 18,
      estimatedArrival: this.formatTime(new Date(now.getTime() + 18 * 60000)),
      status: "in-progress",
      items: [
        {
          id: "dish-101",
          name: "Authentic Margherita D.O.P.",
          price: 16.50,
          quantity: 1,
          crust: "Classic Neapolitan (Thin & Airy)",
          toppings: ["Extra Buffalo Mozzarella (+ $2.50)"],
          itemTotal: 19.00
        },
        {
          id: "dish-104",
          name: "Crispy Bruschetta Pomodoro",
          price: 9.80,
          quantity: 1,
          crust: "Standard Ciabatta",
          toppings: [],
          itemTotal: 9.80
        }
      ],
      bill: {
        subtotal: 28.80,
        deliveryFee: 0,
        taxes: 2.30,
        discount: 10.00,
        tip: 2.00,
        grandTotal: 23.10
      },
      stageHistory: {
        1: { name: "Order Placed", time: placedTimeStr, completed: true },
        2: { name: "Restaurant Confirmed", time: this.formatTime(new Date(now.getTime() - 2 * 60000)), completed: true },
        3: { name: "Food Getting Prepared", time: this.formatTime(new Date(now.getTime() - 1 * 60000)), completed: true },
        4: { name: "Picked Up by Delivery Hero", time: null, completed: false },
        5: { name: "Out for Delivery", time: null, completed: false },
        6: { name: "Delivered", time: null, completed: false }
      }
    };

    this.ordersHistory.unshift(this.activeOrder);
    this.saveState();
    this.updateOrdersBadge();
    
    // Show live track button in navbar
    const trackBtn = document.getElementById('nav-track-btn');
    if (trackBtn) {
      trackBtn.classList.remove('hidden');
      trackBtn.classList.add('flex');
    }
  }

  formatTime(date) {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  }

  // ================= NAVIGATION & VIEW SWITCHING =================
  switchView(viewName) {
    this.currentView = viewName;
    document.getElementById('view-explore').classList.add('hidden');
    document.getElementById('view-restaurant').classList.add('hidden');
    document.getElementById('view-tracking').classList.add('hidden');
    document.getElementById('view-orders').classList.add('hidden');

    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.remove('hidden');

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (viewName === 'tracking') {
      this.initOrUpdateTrackingView();
    } else if (viewName === 'orders') {
      this.renderOrdersHistory();
    }
  }

  showExploreView() {
    this.switchView('explore');
  }

  showOrdersView() {
    this.switchView('orders');
  }

  showActiveOrderTracking() {
    if (!this.activeOrder) {
      this.showToast("No active order currently in progress.", "info");
      return;
    }
    this.switchView('tracking');
  }

  // ================= CATEGORIES & RESTAURANTS RENDERING =================
  renderCategories() {
    const categories = [
      { name: "All", icon: "🔥", desc: "Popular" },
      { name: "Pizzas", icon: "🍕", desc: "Woodfired" },
      { name: "Burgers", icon: "🍔", desc: "Smash Burgers" },
      { name: "Ramen & Sushi", icon: "🍜", desc: "Japanese" },
      { name: "Biryani & Curries", icon: "🍛", desc: "Royal Indian" },
      { name: "Healthy Bowls", icon: "🥗", desc: "Acai & Salads" },
      { name: "Desserts", icon: "🍰", desc: "Sweet Pastries" }
    ];

    const container = document.getElementById('categories-container');
    if (!container) return;

    container.innerHTML = categories.map(cat => `
      <button 
        onclick="app.selectCategory('${cat.name}')"
        class="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border transition-all whitespace-nowrap ${
          this.currentCategory === cat.name 
            ? 'bg-gradient-to-r from-[#FF5200] to-[#FF385C] text-white border-transparent shadow-md shadow-orange-500/20' 
            : 'bg-white hover:bg-orange-50/80 border-stone-200/80 text-stone-700'
        }"
      >
        <span class="text-xl">${cat.icon}</span>
        <div class="text-left">
          <div class="text-xs font-bold leading-tight">${cat.name}</div>
          <div class="text-[10px] ${this.currentCategory === cat.name ? 'text-orange-100' : 'text-stone-400'}">${cat.desc}</div>
        </div>
      </button>
    `).join('');
  }

  selectCategory(catName) {
    this.currentCategory = catName;
    this.renderCategories();
    this.renderRestaurants();
  }

  setFilter(filterType) {
    this.activeFilter = filterType;
    document.querySelectorAll('.filter-pill').forEach(btn => {
      btn.classList.remove('bg-[#FF5200]', 'text-white', 'shadow-sm');
      btn.classList.add('bg-white', 'text-stone-700', 'border', 'border-stone-200');
    });

    const activeBtn = event.currentTarget;
    if (activeBtn) {
      activeBtn.classList.remove('bg-white', 'text-stone-700', 'border-stone-200');
      activeBtn.classList.add('bg-[#FF5200]', 'text-white', 'shadow-sm');
    }

    this.renderRestaurants();
  }

  renderRestaurants() {
    const grid = document.getElementById('restaurants-grid');
    if (!grid) return;

    let filtered = [...this.restaurants];

    // Filter by category
    if (this.currentCategory !== 'All') {
      const matchKey = this.currentCategory.toLowerCase();
      filtered = filtered.filter(r => 
        r.cuisine.toLowerCase().includes(matchKey) || 
        r.name.toLowerCase().includes(matchKey) ||
        r.menu.some(m => m.category.toLowerCase().includes(matchKey))
      );
    }

    // Filter by toolbar pills
    if (this.activeFilter === 'veg') {
      filtered = filtered.filter(r => r.menu.some(m => m.isVeg));
    } else if (this.activeFilter === 'fast') {
      filtered = filtered.filter(r => parseInt(r.deliveryTime) <= 20);
    } else if (this.activeFilter === 'rated') {
      filtered = filtered.filter(r => r.rating >= 4.8);
    }

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full py-16 text-center">
          <div class="w-16 h-16 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mx-auto mb-3 text-2xl">🍲</div>
          <h3 class="text-lg font-bold text-stone-800">No restaurants matched your craving</h3>
          <p class="text-xs text-stone-500 mt-1">Try switching categories or clearing filters.</p>
          <button onclick="app.setFilter('all'); app.selectCategory('All');" class="mt-4 bg-[#FF5200] text-white text-xs font-bold px-4 py-2 rounded-xl">View All Restaurants</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(rest => `
      <div 
        onclick="app.openRestaurant('${rest.id}')"
        class="bg-white rounded-3xl overflow-hidden border border-orange-100 shadow-sm shadow-card-hover cursor-pointer group flex flex-col justify-between"
      >
        <div>
          <!-- Restaurant Banner Image -->
          <div class="relative h-48 w-full overflow-hidden bg-stone-100">
            <img 
              src="${rest.image}" 
              alt="${rest.name}" 
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>

            <!-- Badges -->
            <div class="absolute top-3 left-3 flex items-center gap-1.5">
              <span class="bg-[#FF5200] text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md">
                ${rest.badge}
              </span>
            </div>

            <!-- Discount Ribbon -->
            <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-bold">
              <div class="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-xl">
                <svg class="w-3.5 h-3.5 text-amber-400 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                <span>${rest.rating}</span>
                <span class="text-stone-300 font-normal">(${rest.reviewCount})</span>
              </div>
              <div class="bg-red-600/90 text-white px-2.5 py-1 rounded-xl text-[11px] font-black uppercase">
                ${rest.discount}
              </div>
            </div>
          </div>

          <!-- Restaurant Details -->
          <div class="p-5">
            <h3 class="text-lg font-bold font-heading text-stone-900 group-hover:text-[#FF5200] transition-colors leading-snug">
              ${rest.name}
            </h3>
            <p class="text-xs text-stone-500 font-medium mt-1 truncate">
              ${rest.cuisine}
            </p>

            <div class="flex items-center gap-4 text-xs text-stone-600 mt-3 pt-3 border-t border-stone-100">
              <div class="flex items-center gap-1 font-bold text-stone-800">
                <svg class="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                <span>${rest.deliveryTime} mins</span>
              </div>
              <span>•</span>
              <div class="flex items-center gap-1">
                <span>📍 ${rest.distance}</span>
              </div>
              <span>•</span>
              <div>
                <span>${rest.priceForTwo}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Card Footer Action -->
        <div class="px-5 pb-5 pt-0">
          <div class="flex items-center justify-between bg-orange-50/60 rounded-2xl p-2.5 border border-orange-100">
            <span class="text-[11px] font-bold text-orange-800">Explore Menu (${rest.menu.length} Dishes)</span>
            <div class="w-7 h-7 rounded-xl bg-[#FF5200] text-white flex items-center justify-center group-hover:translate-x-1 transition-transform shadow-sm">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"/></svg>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  }

  // ================= RESTAURANT DETAIL & MENU VIEW =================
  openRestaurant(restId) {
    const rest = this.restaurants.find(r => r.id === restId);
    if (!rest) return;
    this.selectedRestaurant = rest;
    this.switchView('restaurant');

    const hero = document.getElementById('restaurant-detail-hero');
    hero.innerHTML = `
      <div class="relative rounded-3xl overflow-hidden bg-stone-900 text-white shadow-xl">
        <div class="h-64 sm:h-72 w-full bg-cover bg-center" style="background-image: url('${rest.bannerImage || rest.image}')">
          <div class="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-transparent"></div>
        </div>

        <div class="absolute bottom-0 left-0 right-0 p-6 sm:p-8 flex flex-wrap items-end justify-between gap-4">
          <div class="max-w-2xl">
            <div class="flex flex-wrap items-center gap-2 mb-2">
              <span class="bg-[#FF5200] text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">${rest.badge}</span>
              <span class="bg-emerald-600/90 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                🛡️ ${rest.hygieneRating}
              </span>
            </div>
            <h1 class="text-2xl sm:text-4xl font-black font-heading leading-tight">${rest.name}</h1>
            <p class="text-xs sm:text-sm text-stone-300 font-medium mt-1">${rest.cuisine} • ${rest.address}</p>
            
            <div class="flex flex-wrap items-center gap-4 text-xs mt-3 text-stone-200">
              <div class="flex items-center gap-1 bg-white/10 backdrop-blur-md px-3 py-1 rounded-xl">
                <span class="text-amber-400 font-bold">★ ${rest.rating}</span>
                <span class="text-stone-300">(${rest.reviewCount} food reviews)</span>
              </div>
              <div class="flex items-center gap-1 bg-white/10 backdrop-blur-md px-3 py-1 rounded-xl">
                <span>⏱️ Prep + Dispatch: <strong>${rest.prepTimeAvg}</strong></span>
              </div>
              <div class="flex items-center gap-1 bg-white/10 backdrop-blur-md px-3 py-1 rounded-xl">
                <span>🛵 <strong>${rest.deliveryTime} mins</strong> to your door</span>
              </div>
            </div>
          </div>

          <div class="bg-red-600/90 text-white border border-red-400/40 rounded-2xl px-4 py-2.5 text-xs font-bold shadow-lg">
            🎁 ${rest.discount}
          </div>
        </div>
      </div>
    `;

    // Render Menu category tabs
    const categories = ["All Dishes", ...new Set(rest.menu.map(m => m.category))];
    const tabsContainer = document.getElementById('restaurant-menu-tabs');
    tabsContainer.innerHTML = categories.map((cat, idx) => `
      <button 
        onclick="app.filterRestaurantMenu('${cat}')"
        class="rest-cat-tab ${idx === 0 ? 'active bg-[#FF5200] text-white' : 'bg-white hover:bg-orange-50 text-stone-700 border border-stone-200'} text-xs font-bold px-4 py-2 rounded-xl whitespace-nowrap transition"
        data-cat="${cat}"
      >
        ${cat}
      </button>
    `).join('');

    this.renderRestaurantDishes(rest.menu);
  }

  filterRestaurantMenu(category) {
    document.querySelectorAll('.rest-cat-tab').forEach(t => {
      t.classList.remove('active', 'bg-[#FF5200]', 'text-white');
      t.classList.add('bg-white', 'text-stone-700', 'border', 'border-stone-200');
      if (t.dataset.cat === category) {
        t.classList.add('active', 'bg-[#FF5200]', 'text-white');
        t.classList.remove('bg-white', 'text-stone-700', 'border-stone-200');
      }
    });

    if (category === "All Dishes") {
      this.renderRestaurantDishes(this.selectedRestaurant.menu);
    } else {
      const filtered = this.selectedRestaurant.menu.filter(m => m.category === category);
      this.renderRestaurantDishes(filtered);
    }
  }

  renderRestaurantDishes(dishes) {
    const grid = document.getElementById('restaurant-dishes-grid');
    if (!grid) return;

    grid.innerHTML = dishes.map(dish => `
      <div class="bg-white rounded-3xl p-5 border border-orange-100/80 shadow-sm flex flex-col justify-between hover:border-orange-300 transition-all">
        <div class="flex items-start justify-between gap-4">
          <div class="flex-1">
            
            <!-- Veg / Non-Veg & Bestseller badge -->
            <div class="flex items-center gap-2 mb-1.5">
              <span class="${dish.isVeg ? 'veg-indicator' : 'non-veg-indicator'}">
                <span class="${dish.isVeg ? 'veg-indicator-dot' : 'non-veg-indicator-triangle'}"></span>
              </span>
              ${dish.isBestseller ? `
                <span class="text-[10px] font-black bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                  ⭐ Bestseller
                </span>
              ` : ''}
              ${dish.spiceLevel > 0 ? `
                <span class="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                  ${'🌶️'.repeat(dish.spiceLevel)}
                </span>
              ` : ''}
            </div>

            <h4 class="text-base font-bold font-heading text-stone-900 leading-snug">${dish.name}</h4>
            <div class="flex items-center gap-2 mt-1">
              <span class="text-base font-black text-stone-900">$${dish.price.toFixed(2)}</span>
              <span class="text-[11px] text-stone-400">• ${dish.calories}</span>
            </div>

            <p class="text-xs text-stone-500 mt-2 line-clamp-2 leading-relaxed">
              ${dish.description}
            </p>
          </div>

          <!-- Dish Image with Add Button -->
          <div class="relative flex-shrink-0 w-28 h-28 rounded-2xl overflow-hidden bg-stone-100 border border-stone-100">
            <img src="${dish.image}" alt="${dish.name}" class="w-full h-full object-cover" loading="lazy" />
            <button 
              onclick="app.openDishCustomizer('${dish.id}')"
              class="absolute bottom-2 left-1/2 -translate-x-1/2 bg-white hover:bg-orange-50 text-[#FF5200] font-black text-xs px-4 py-1.5 rounded-full border border-orange-200 shadow-md hover:scale-105 transition"
            >
              ADD +
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
          <span>★ ${dish.rating} (${dish.reviews} ratings)</span>
          <span class="text-orange-600 font-semibold cursor-pointer hover:underline" onclick="app.openDishCustomizer('${dish.id}')">Customizable options</span>
        </div>
      </div>
    `).join('');
  }

  // ================= DISH CUSTOMIZATION MODAL =================
  openDishCustomizer(dishId) {
    if (!this.selectedRestaurant) return;
    const dish = this.selectedRestaurant.menu.find(d => d.id === dishId);
    if (!dish) return;

    const modal = document.getElementById('dish-modal');
    const content = document.getElementById('dish-modal-content');

    content.innerHTML = `
      <div class="relative h-48 w-full">
        <img src="${dish.image}" class="w-full h-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent"></div>
        <button onclick="app.closeDishCustomizer()" class="absolute top-4 right-4 bg-black/40 text-white p-2 rounded-full hover:bg-black/70">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
        <div class="absolute bottom-4 left-4 right-4 text-white">
          <div class="flex items-center gap-2 mb-1">
            <span class="${dish.isVeg ? 'veg-indicator' : 'non-veg-indicator'}">
              <span class="${dish.isVeg ? 'veg-indicator-dot' : 'non-veg-indicator-triangle'}"></span>
            </span>
            <span class="text-xs font-bold text-amber-300">${dish.category}</span>
          </div>
          <h3 class="text-xl font-black font-heading">${dish.name}</h3>
        </div>
      </div>

      <div class="p-6 space-y-5">
        <p class="text-xs text-stone-600 leading-relaxed">${dish.description}</p>
        
        <!-- Base / Crust Selection -->
        ${dish.options && dish.options.crusts ? `
          <div>
            <h4 class="text-xs font-bold text-stone-800 uppercase tracking-wider mb-2">Select Portion / Crust Option</h4>
            <div class="space-y-2">
              ${dish.options.crusts.map((crust, idx) => `
                <label class="flex items-center justify-between p-3 rounded-xl border border-stone-200 hover:border-orange-300 cursor-pointer text-xs">
                  <div class="flex items-center gap-2.5">
                    <input type="radio" name="dish-crust" value="${crust}" ${idx === 0 ? 'checked' : ''} class="accent-[#FF5200]">
                    <span class="font-semibold text-stone-800">${crust}</span>
                  </div>
                </label>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Add-ons / Toppings -->
        ${dish.options && dish.options.toppings && dish.options.toppings.length > 0 ? `
          <div>
            <h4 class="text-xs font-bold text-stone-800 uppercase tracking-wider mb-2">Gourmet Add-ons (Optional)</h4>
            <div class="space-y-2">
              ${dish.options.toppings.map(topping => `
                <label class="flex items-center justify-between p-3 rounded-xl border border-stone-200 hover:border-orange-300 cursor-pointer text-xs">
                  <div class="flex items-center gap-2.5">
                    <input type="checkbox" name="dish-topping" value="${topping}" class="accent-[#FF5200]">
                    <span class="text-stone-700">${topping}</span>
                  </div>
                </label>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Cooking Instruction / Dietary Notes -->
        <div>
          <label class="block text-xs font-bold text-stone-800 mb-1">Kitchen Instructions (Optional)</label>
          <input 
            type="text" 
            id="dish-custom-notes" 
            placeholder="e.g. Less spicy, extra crispy, sauce on the side" 
            class="w-full text-xs border border-stone-200 rounded-xl px-3 py-2.5 outline-none focus:border-[#FF5200]"
          />
        </div>

        <!-- Add to cart CTA -->
        <div class="pt-4 border-t border-stone-100 flex items-center justify-between gap-4">
          <div>
            <span class="text-[10px] text-stone-400 uppercase font-bold block">Base Price</span>
            <span class="text-xl font-black text-stone-900">$${dish.price.toFixed(2)}</span>
          </div>
          <button 
            onclick="app.confirmAddCustomizedDish('${dish.id}')"
            class="flex-1 bg-[#FF5200] hover:bg-[#E04800] text-white py-3 rounded-2xl font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/30 transition"
          >
            Add to Order Cart
          </button>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  closeDishCustomizer() {
    const modal = document.getElementById('dish-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  confirmAddCustomizedDish(dishId) {
    const dish = this.selectedRestaurant.menu.find(d => d.id === dishId);
    if (!dish) return;

    // Check if adding from a different restaurant
    if (this.cartRestaurantId && this.cartRestaurantId !== this.selectedRestaurant.id && this.cart.length > 0) {
      if (!confirm("Your cart has items from another restaurant. Replace cart with items from " + this.selectedRestaurant.name + "?")) {
        return;
      }
      this.cart = [];
    }
    this.cartRestaurantId = this.selectedRestaurant.id;

    // Read selected options
    const crustRadio = document.querySelector('input[name="dish-crust"]:checked');
    const selectedCrust = crustRadio ? crustRadio.value : "Standard";

    const selectedToppings = [];
    document.querySelectorAll('input[name="dish-topping"]:checked').forEach(cb => {
      selectedToppings.push(cb.value);
    });

    const notes = document.getElementById('dish-custom-notes')?.value || "";

    // Calculate item total including add-ons
    let itemPrice = dish.price;
    selectedToppings.forEach(t => {
      const match = t.match(/\+\s*\$([0-9.]+)/);
      if (match) itemPrice += parseFloat(match[1]);
    });
    if (selectedCrust) {
      const match = selectedCrust.match(/\+\s*\$([0-9.]+)/);
      if (match) itemPrice += parseFloat(match[1]);
    }

    this.cart.push({
      cartItemId: "cart-" + Date.now(),
      dishId: dish.id,
      name: dish.name,
      basePrice: dish.price,
      itemTotal: itemPrice,
      quantity: 1,
      crust: selectedCrust,
      toppings: selectedToppings,
      notes: notes,
      image: dish.image,
      restaurantId: this.selectedRestaurant.id
    });

    this.closeDishCustomizer();
    this.saveState();
    this.updateCartUI();
    this.showToast(`Added ${dish.name} to cart!`, "success");
    this.toggleCart(true);
  }

  // ================= CART DRAWER & CHECKOUT =================
  toggleCart(open) {
    const drawer = document.getElementById('cart-drawer');
    const panel = document.getElementById('cart-panel');
    if (!drawer || !panel) return;

    if (open) {
      drawer.classList.remove('opacity-0', 'pointer-events-none');
      drawer.classList.add('opacity-100', 'pointer-events-auto');
      panel.classList.remove('translate-x-full');
      this.updateCartUI();
    } else {
      drawer.classList.remove('opacity-100', 'pointer-events-auto');
      drawer.classList.add('opacity-0', 'pointer-events-none');
      panel.classList.add('translate-x-full');
    }
  }

  updateCartItemQty(cartItemId, delta) {
    const itemIndex = this.cart.findIndex(i => i.cartItemId === cartItemId);
    if (itemIndex > -1) {
      this.cart[itemIndex].quantity += delta;
      if (this.cart[itemIndex].quantity <= 0) {
        this.cart.splice(itemIndex, 1);
      }
    }
    if (this.cart.length === 0) {
      this.cartRestaurantId = null;
    }
    this.saveState();
    this.updateCartUI();
  }

  setTip(amount) {
    this.driverTip = amount;
    document.querySelectorAll('.tip-btn').forEach(btn => {
      btn.classList.remove('active', 'bg-orange-100', 'border-[#FF5200]', 'text-[#FF5200]');
      btn.classList.add('bg-white', 'border-stone-200', 'text-stone-700');
    });
    const clicked = event.currentTarget;
    if (clicked) {
      clicked.classList.add('active', 'bg-orange-100', 'border-[#FF5200]', 'text-[#FF5200]');
      clicked.classList.remove('bg-white', 'border-stone-200', 'text-stone-700');
    }
    this.updateCartUI();
  }

  applyCoupon() {
    const input = document.getElementById('cart-coupon-input');
    const code = input ? input.value.trim().toUpperCase() : "";
    if (!code) return;

    if (PROMO_COUPONS[code]) {
      this.appliedCoupon = { code: code, ...PROMO_COUPONS[code] };
      this.showToast(`Promo ${code} applied successfully! 🎉`, "success");
      input.value = "";
      this.updateCartUI();
    } else {
      this.showToast("Invalid promo code. Try 'HUNGRY50' or 'FREEDEL'!", "error");
    }
  }

  removeCoupon() {
    this.appliedCoupon = null;
    this.showToast("Coupon removed.", "info");
    this.updateCartUI();
  }

  calculateCartBill() {
    const subtotal = this.cart.reduce((sum, item) => sum + (item.itemTotal * item.quantity), 0);
    let deliveryFee = subtotal >= 35 ? 0 : 2.99;
    const taxes = subtotal > 0 ? parseFloat((subtotal * 0.08).toFixed(2)) : 0;
    let discount = 0;

    if (this.appliedCoupon && subtotal > 0) {
      if (this.appliedCoupon.freeDelivery) {
        deliveryFee = 0;
      }
      if (this.appliedCoupon.discountPercent) {
        const rawDiscount = (subtotal * this.appliedCoupon.discountPercent) / 100;
        discount = Math.min(rawDiscount, this.appliedCoupon.maxDiscount || 999);
      }
      if (this.appliedCoupon.discountFlat) {
        discount = Math.min(this.appliedCoupon.discountFlat, subtotal);
      }
    }

    const grandTotal = Math.max(0, subtotal + deliveryFee + taxes - discount + this.driverTip);

    return {
      subtotal,
      deliveryFee,
      taxes,
      discount,
      tip: this.driverTip,
      grandTotal
    };
  }

  updateCartUI() {
    const countEl = document.getElementById('nav-cart-count');
    const totalEl = document.getElementById('nav-cart-total');
    const container = document.getElementById('cart-items-container');
    const restNameEl = document.getElementById('cart-restaurant-name');

    const totalCount = this.cart.reduce((sum, i) => sum + i.quantity, 0);
    const bill = this.calculateCartBill();

    if (countEl) countEl.textContent = totalCount;
    if (totalEl) totalEl.textContent = `$${bill.grandTotal.toFixed(2)}`;

    // Set restaurant name in cart
    if (this.cartRestaurantId) {
      const rest = this.restaurants.find(r => r.id === this.cartRestaurantId);
      if (restNameEl && rest) restNameEl.textContent = rest.name;
    } else if (restNameEl) {
      restNameEl.textContent = "Your cart is empty";
    }

    if (!container) return;

    if (this.cart.length === 0) {
      container.innerHTML = `
        <div class="h-64 flex flex-col items-center justify-center text-center">
          <div class="w-16 h-16 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center text-2xl mb-3">🛒</div>
          <h4 class="text-sm font-bold text-stone-800">Your Craver cart is empty</h4>
          <p class="text-xs text-stone-400 mt-1 max-w-[200px]">Add fresh woodfired pizzas, burgers, or bowls to begin!</p>
        </div>
      `;
    } else {
      container.innerHTML = this.cart.map(item => `
        <div class="bg-white rounded-2xl p-3.5 border border-stone-200/80 flex items-start justify-between gap-3 shadow-sm">
          <div class="flex-1">
            <h4 class="text-xs font-bold text-stone-900 leading-snug">${item.name}</h4>
            <div class="text-[11px] font-semibold text-stone-500 mt-0.5">$${item.itemTotal.toFixed(2)} each</div>
            
            ${item.crust ? `<div class="text-[10px] text-stone-400 mt-1">Base: ${item.crust}</div>` : ''}
            ${item.toppings && item.toppings.length > 0 ? `<div class="text-[10px] text-orange-600">Add-ons: ${item.toppings.join(', ')}</div>` : ''}
            ${item.notes ? `<div class="text-[10px] italic text-stone-400">Note: ${item.notes}</div>` : ''}
          </div>

          <!-- Quantity Stepper -->
          <div class="flex items-center gap-2 bg-orange-50/80 border border-orange-200 rounded-xl px-2 py-1">
            <button onclick="app.updateCartItemQty('${item.cartItemId}', -1)" class="text-stone-600 hover:text-red-600 font-bold px-1 text-sm">-</button>
            <span class="text-xs font-black text-stone-900">${item.quantity}</span>
            <button onclick="app.updateCartItemQty('${item.cartItemId}', 1)" class="text-stone-600 hover:text-emerald-600 font-bold px-1 text-sm">+</button>
          </div>
        </div>
      `).join('');
    }

    // Applied coupon banner
    const couponPill = document.getElementById('applied-coupon-pill');
    if (couponPill) {
      if (this.appliedCoupon) {
        couponPill.classList.remove('hidden');
        couponPill.innerHTML = `
          <div class="flex items-center justify-between bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-3 py-1.5 text-xs font-bold">
            <div class="flex items-center gap-1.5">
              <span>🎟️ Promo <strong>${this.appliedCoupon.code}</strong> Applied</span>
              <span class="text-[10px] font-normal text-emerald-600">(${this.appliedCoupon.desc})</span>
            </div>
            <button onclick="app.removeCoupon()" class="text-emerald-700 hover:text-red-600 text-sm">×</button>
          </div>
        `;
      } else {
        couponPill.classList.add('hidden');
      }
    }

    // Update bill elements
    document.getElementById('bill-subtotal').textContent = `$${bill.subtotal.toFixed(2)}`;
    document.getElementById('bill-delivery').textContent = bill.deliveryFee === 0 ? "FREE" : `$${bill.deliveryFee.toFixed(2)}`;
    document.getElementById('bill-taxes').textContent = `$${bill.taxes.toFixed(2)}`;

    const discountRow = document.getElementById('bill-discount-row');
    const discountEl = document.getElementById('bill-discount');
    if (bill.discount > 0) {
      discountRow.style.display = 'flex';
      discountEl.textContent = `-$${bill.discount.toFixed(2)}`;
    } else {
      discountRow.style.display = 'none';
    }

    const tipRow = document.getElementById('bill-tip-row');
    const tipEl = document.getElementById('bill-tip');
    if (bill.tip > 0) {
      tipRow.style.display = 'flex';
      tipEl.textContent = `+$${bill.tip.toFixed(2)}`;
    } else {
      tipRow.style.display = 'none';
    }

    document.getElementById('bill-grand-total').textContent = `$${bill.grandTotal.toFixed(2)}`;
  }

  // ================= PLACE ORDER =================
  placeOrder() {
    if (this.cart.length === 0) {
      this.showToast("Please add dishes to your cart first!", "error");
      return;
    }

    const rest = this.restaurants.find(r => r.id === this.cartRestaurantId) || this.restaurants[0];
    const driver = DELIVERY_PARTNERS[Math.floor(Math.random() * DELIVERY_PARTNERS.length)];
    const bill = this.calculateCartBill();
    const now = new Date();
    const placedTimeStr = this.formatTime(now);

    const newOrder = {
      id: "CRV-" + Math.floor(10000 + Math.random() * 90000),
      restaurant: rest,
      driver: driver,
      address: this.currentAddress,
      placedTime: placedTimeStr,
      placedDate: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      currentStage: 1, // Starts at Stage 1: Order Placed!
      estimatedMinutes: parseInt(rest.deliveryTime.split('-')[1]) || 25,
      estimatedArrival: this.formatTime(new Date(now.getTime() + 25 * 60000)),
      status: "in-progress",
      items: [...this.cart],
      bill: bill,
      stageHistory: {
        1: { name: "Order Placed", time: placedTimeStr, completed: true },
        2: { name: "Restaurant Confirmed", time: null, completed: false },
        3: { name: "Food Getting Prepared", time: null, completed: false },
        4: { name: "Picked Up by Delivery Hero", time: null, completed: false },
        5: { name: "Out for Delivery", time: null, completed: false },
        6: { name: "Delivered", time: null, completed: false }
      }
    };

    this.activeOrder = newOrder;
    this.ordersHistory.unshift(newOrder);

    // Reset cart
    this.cart = [];
    this.cartRestaurantId = null;
    this.appliedCoupon = null;

    this.saveState();
    this.updateCartUI();
    this.toggleCart(false);
    this.updateOrdersBadge();

    // Show live tracking button in navbar
    const trackBtn = document.getElementById('nav-track-btn');
    if (trackBtn) {
      trackBtn.classList.remove('hidden');
      trackBtn.classList.add('flex');
    }

    // Trigger celebration confetti
    try {
      if (window.confetti) {
        window.confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    } catch(e) {}

    this.showToast(`Order #${newOrder.id} placed! Kitchen is notified.`, "success");

    // Switch directly to Live Tracking View
    this.switchView('tracking');

    // Start auto advance
    this.startAutoAdvance();
  }

  // ================= LIVE TRACKING & STAGE VISUALIZER =================
  initOrUpdateTrackingView() {
    if (!this.activeOrder) return;

    const order = this.activeOrder;
    const titleEl = document.getElementById('track-order-title');
    const restNameEl = document.getElementById('track-restaurant-name');
    const countdownEl = document.getElementById('track-eta-countdown');
    const exactEtaEl = document.getElementById('track-exact-eta-time');
    const addrEl = document.getElementById('track-summary-address');

    if (titleEl) titleEl.textContent = `Order #${order.id}`;
    if (restNameEl) restNameEl.textContent = `${order.restaurant.name} • Placed at ${order.placedTime}`;
    if (countdownEl) countdownEl.textContent = order.currentStage === 6 ? "Delivered!" : `${order.estimatedMinutes} mins`;
    if (exactEtaEl) exactEtaEl.textContent = order.currentStage === 6 ? "Meal completed" : `Arriving by ${order.estimatedArrival}`;
    if (addrEl) addrEl.textContent = `Delivering to: ${order.address.street}`;

    // Render Stage Stepper
    this.renderStageStepper();

    // Kitchen prep box visibility
    const prepBox = document.getElementById('kitchen-prep-box');
    if (prepBox) {
      if (order.currentStage === 3) {
        prepBox.classList.remove('hidden');
      } else {
        prepBox.classList.add('hidden');
      }
    }

    // Render Delivery Guy Card (Locked vs Unlocked based on Stage 4+)
    this.renderDeliveryPartnerCard();

    // Render Items Summary List
    this.renderTrackingItemsList();

    // Initialize or update Map
    this.initOrUpdateMap();
  }

  renderStageStepper() {
    if (!this.activeOrder) return;
    const container = document.getElementById('stage-stepper-container');
    if (!container) return;

    const stages = [
      { num: 1, title: "Order Placed", subtitle: "Received & Sent to Restaurant", icon: "📝" },
      { num: 2, title: "Kitchen Accepted", subtitle: "Order queued with Chef", icon: "👨‍🍳" },
      { num: 3, title: "Food Getting Prepared", subtitle: "Woodfiring & cooking fresh", icon: "🍳" },
      { num: 4, title: "Picked Up by Hero", subtitle: "Packed in thermal carrier", icon: "🛵" },
      { num: 5, title: "Out for Delivery", subtitle: "En route to your address", icon: "📍" },
      { num: 6, title: "Food Delivered", subtitle: "Enjoy your hot meal!", icon: "🎉" }
    ];

    const currentStage = this.activeOrder.currentStage;

    // Highlight stage jump buttons
    document.querySelectorAll('.stage-jump-btn').forEach(btn => {
      const s = parseInt(btn.dataset.stage);
      if (s === currentStage) {
        btn.classList.add('bg-[#FF5200]', 'text-white', 'border-transparent');
        btn.classList.remove('bg-white', 'text-stone-700');
      } else {
        btn.classList.remove('bg-[#FF5200]', 'text-white', 'border-transparent');
        btn.classList.add('bg-white', 'text-stone-700');
      }
    });

    container.innerHTML = `
      <div class="relative">
        <!-- Connecting Line -->
        <div class="hidden md:block absolute top-1/2 left-6 right-6 h-1 bg-stone-200 -translate-y-1/2 z-0">
          <div class="h-full bg-gradient-to-r from-[#FF5200] via-[#FF8A00] to-emerald-500 transition-all duration-700" style="width: ${((currentStage - 1) / 5) * 100}%;"></div>
        </div>

        <!-- Stages Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-4 relative z-10">
          ${stages.map(stage => {
            const isCompleted = stage.num < currentStage;
            const isCurrent = stage.num === currentStage;
            const historyItem = this.activeOrder.stageHistory[stage.num];
            const timestamp = historyItem && historyItem.time ? historyItem.time : (isCompleted || isCurrent ? this.activeOrder.placedTime : "--:--");

            let circleClass = "bg-stone-100 text-stone-400 border-2 border-stone-200";
            if (isCompleted) {
              circleClass = "bg-emerald-500 text-white border-2 border-emerald-500 shadow-md shadow-emerald-500/25";
            } else if (isCurrent) {
              circleClass = "bg-[#FF5200] text-white border-4 border-orange-200 shadow-lg shadow-orange-500/30 animate-bounce";
            }

            return `
              <div class="bg-white/90 backdrop-blur-sm md:bg-transparent rounded-2xl p-3 md:p-1 border md:border-0 border-stone-100 flex md:flex-col items-center md:text-center gap-3 md:gap-2">
                <div class="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg ${circleClass} transition-all">
                  ${isCompleted ? '✓' : stage.icon}
                </div>
                <div class="flex-1 md:w-full">
                  <div class="flex md:block items-center justify-between">
                    <span class="text-xs font-bold ${isCurrent ? 'text-[#FF5200]' : (isCompleted ? 'text-stone-900' : 'text-stone-400')} block leading-tight">
                      ${stage.title}
                    </span>
                    <span class="text-[10px] font-mono font-bold ${isCurrent ? 'bg-orange-100 text-orange-700' : 'text-stone-400'} px-1.5 py-0.5 rounded">
                      ${timestamp}
                    </span>
                  </div>
                  <span class="text-[10px] text-stone-500 hidden sm:block mt-0.5">${stage.subtitle}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  // ================= CORE FEATURE: DELIVERY PARTNER CARD =================
  // Information of the delivery guy is ONLY available once food is picked up (Stage 4+)
  renderDeliveryPartnerCard() {
    const wrapper = document.getElementById('delivery-partner-wrapper');
    if (!wrapper || !this.activeOrder) return;

    const order = this.activeOrder;
    const isPickedUp = order.currentStage >= 4; // True once picked up from restaurant
    const driver = order.driver;

    if (!isPickedUp) {
      // LOCKED STATE: Driver information is hidden/protected before pickup
      wrapper.innerHTML = `
        <div class="bg-gradient-to-r from-amber-50/70 to-orange-50/50 border-2 border-dashed border-amber-300 rounded-3xl p-5 relative overflow-hidden transition-all">
          <div class="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4">
            
            <!-- Masked Driver Avatar & Lock Badge -->
            <div class="flex items-center gap-4 text-center sm:text-left">
              <div class="relative w-16 h-16 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-600 shadow-inner">
                <svg class="w-8 h-8 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                </svg>
                <span class="absolute -bottom-1 -right-1 bg-amber-500 text-white p-1 rounded-full text-[10px]">🔒</span>
              </div>
              
              <div>
                <div class="inline-flex items-center gap-1.5 bg-amber-200/70 text-amber-900 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full mb-1">
                  🔒 Courier Privacy Protected
                </div>
                <h4 class="text-base font-bold font-heading text-stone-900">
                  Assigning Delivery Partner: <span class="font-mono text-stone-500">Alex M••••••</span>
                </h4>
                <p class="text-xs text-amber-800 font-medium mt-0.5">
                  Vehicle: <span class="font-mono text-stone-500">••-•••-••••</span> • Phone: <span class="font-mono text-stone-500">+1 (555) •••-••••</span>
                </p>
              </div>
            </div>

            <!-- Disabled Action with Tooltip -->
            <div class="flex items-center gap-2">
              <button disabled class="opacity-50 cursor-not-allowed bg-stone-200 text-stone-500 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                <span>Call Driver (Locked)</span>
              </button>
            </div>
          </div>

          <!-- Explanatory Banner per User's Specific Requirement -->
          <div class="mt-4 pt-3 border-t border-amber-200/60 flex items-start gap-2 text-xs text-amber-900">
            <span class="text-sm">ℹ️</span>
            <p class="leading-relaxed">
              <strong>Notice:</strong> As required by express delivery & privacy protocols, the courier's real contact information, live photo, and vehicle registration are <strong>only made available once food has been picked up from the restaurant</strong> (Stage 4). Advance stage to unlock!
            </p>
          </div>
        </div>
      `;
    } else {
      // UNLOCKED STATE: Driver details revealed!
      wrapper.innerHTML = `
        <div class="bg-gradient-to-r from-emerald-50 via-teal-50 to-white border-2 border-emerald-400 rounded-3xl p-5 shadow-md driver-unlocked-glow transition-all">
          <div class="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4">
            
            <!-- Real Driver Photo, Name, Rating & Vehicle -->
            <div class="flex items-center gap-4 text-center sm:text-left">
              <div class="relative w-16 h-16 rounded-2xl overflow-hidden border-2 border-emerald-500 shadow-md">
                <img src="${driver.photo}" alt="${driver.name}" class="w-full h-full object-cover">
                <span class="absolute bottom-0 right-0 bg-emerald-500 text-white p-0.5 rounded-tl-lg text-[10px]">✓</span>
              </div>

              <div>
                <div class="inline-flex items-center gap-1.5 bg-emerald-200 text-emerald-900 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full mb-1">
                  🎉 Courier Details Unlocked (Picked Up)
                </div>
                <h4 class="text-lg font-black font-heading text-stone-900 flex items-center gap-2">
                  <span>${driver.name}</span>
                  <span class="text-xs font-bold text-amber-500 flex items-center">★ ${driver.rating}</span>
                </h4>
                <p class="text-xs text-stone-600 font-semibold mt-0.5">
                  🛵 ${driver.vehicle} • Plate: <span class="font-mono text-stone-900 bg-stone-200/70 px-1.5 py-0.5 rounded">${driver.licensePlate}</span>
                </p>
                <div class="flex items-center gap-3 text-[11px] text-emerald-700 mt-1">
                  <span>🛡️ ${driver.safetyGear}</span>
                  <span>• 🌡️ ${driver.temperature}</span>
                </div>
              </div>
            </div>

            <!-- Action Buttons: Real Call & Chat modals -->
            <div class="flex items-center gap-2">
              <button 
                onclick="app.startPhoneCall('${driver.name}', '${driver.photo}')" 
                class="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-emerald-600/30 hover:scale-105 transition"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                <span>Call ${driver.name.split(' ')[0]}</span>
              </button>
              
              <button 
                onclick="app.openDriverChat('${driver.name}', '${driver.photo}')" 
                class="bg-stone-900 hover:bg-[#FF5200] text-white px-3 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
                <span>Chat</span>
              </button>
            </div>
          </div>
        </div>
      `;
    }
  }

  // ================= LEAFLET MAP & LIVE ROUTE LOCATION =================
  initOrUpdateMap() {
    const mapContainer = document.getElementById('tracking-map');
    if (!mapContainer || !this.activeOrder) return;

    const restCoord = this.activeOrder.restaurant.coordinates || { lat: 40.7128, lng: -74.0060 };
    const custCoord = this.activeOrder.address.coordinates || { lat: 40.7142, lng: -73.9950 };

    // Generate waypoints between restaurant and customer
    this.driverRouteWaypoints = this.generateWaypoints(restCoord, custCoord, 8);

    if (!this.map) {
      // Initialize Leaflet Map
      this.map = L.map('tracking-map', {
        zoomControl: false,
        attributionControl: false
      }).setView([ (restCoord.lat + custCoord.lat) / 2, (restCoord.lng + custCoord.lng) / 2 ], 15);

      // CartoDB Positron / OSM tiles
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19
      }).addTo(this.map);

      // Zoom control in bottom right
      L.control.zoom({ position: 'bottomright' }).addTo(this.map);

      // Restaurant Marker
      const restIcon = L.divIcon({
        className: 'custom-map-marker',
        html: `<div class="w-10 h-10 rounded-2xl bg-stone-900 border-2 border-white shadow-xl flex items-center justify-center text-lg">🍕</div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });
      this.restMarker = L.marker([restCoord.lat, restCoord.lng], { icon: restIcon })
        .addTo(this.map)
        .bindPopup(`<b>${this.activeOrder.restaurant.name}</b><br>Kitchen preparing fresh.`);

      // Customer Marker
      const custIcon = L.divIcon({
        className: 'custom-map-marker',
        html: `<div class="w-10 h-10 rounded-2xl bg-emerald-600 border-2 border-white shadow-xl flex items-center justify-center text-lg">🏠</div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });
      this.customerMarker = L.marker([custCoord.lat, custCoord.lng], { icon: custIcon })
        .addTo(this.map)
        .bindPopup(`<b>Delivery Address</b><br>${this.activeOrder.address.street}`);

      // Route Polyline
      const pathPoints = this.driverRouteWaypoints.map(pt => [pt.lat, pt.lng]);
      this.routePolyline = L.polyline(pathPoints, {
        color: '#FF5200',
        weight: 5,
        opacity: 0.8,
        dashArray: '8, 8'
      }).addTo(this.map);

      // Driver marker
      const driverIcon = L.divIcon({
        className: 'custom-map-marker',
        html: `<div class="rider-pulse text-lg">🛵</div>`,
        iconSize: [44, 44],
        iconAnchor: [22, 22]
      });
      this.driverMarker = L.marker([restCoord.lat, restCoord.lng], { icon: driverIcon }).addTo(this.map);

      this.map.fitBounds(this.routePolyline.getBounds(), { padding: [50, 50] });
    }

    // Update driver marker position based on stage
    this.updateDriverMapPosition();
  }

  generateWaypoints(start, end, steps) {
    const waypoints = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Add slight organic curve to route
      const curve = Math.sin(t * Math.PI) * 0.002;
      waypoints.push({
        lat: start.lat + (end.lat - start.lat) * t + curve,
        lng: start.lng + (end.lng - start.lng) * t - (curve * 0.5)
      });
    }
    return waypoints;
  }

  updateDriverMapPosition() {
    if (!this.driverMarker || !this.activeOrder || !this.driverRouteWaypoints.length) return;

    const stage = this.activeOrder.currentStage;
    const hudStatus = document.getElementById('map-hud-status');
    const hudDist = document.getElementById('map-hud-dist');

    let targetWaypointIndex = 0;

    if (stage <= 3) {
      // Driver at or near restaurant
      targetWaypointIndex = 0;
      if (hudStatus) hudStatus.textContent = "Driver waiting at restaurant";
      if (hudDist) hudDist.textContent = "1.8 km to delivery";
    } else if (stage === 4) {
      // Food just picked up!
      targetWaypointIndex = 1;
      if (hudStatus) hudStatus.textContent = "Order picked up • Departing kitchen";
      if (hudDist) hudDist.textContent = "1.6 km to delivery";
    } else if (stage === 5) {
      // En route to customer home
      targetWaypointIndex = 5;
      if (hudStatus) hudStatus.textContent = "Rider moving fast (32 km/h)";
      if (hudDist) hudDist.textContent = "0.7 km away • Arriving soon";
    } else if (stage === 6) {
      // Delivered at customer doorstep
      targetWaypointIndex = this.driverRouteWaypoints.length - 1;
      if (hudStatus) hudStatus.textContent = "Food Delivered at Doorstep! 🎉";
      if (hudDist) hudDist.textContent = "Arrived (0 km)";
    }

    const targetCoord = this.driverRouteWaypoints[targetWaypointIndex];
    if (targetCoord) {
      this.driverMarker.setLatLng([targetCoord.lat, targetCoord.lng]);
    }
  }

  // ================= STAGE ADVANCER & SIMULATION =================
  advanceOrderStage() {
    if (!this.activeOrder) return;
    if (this.activeOrder.currentStage >= 6) {
      this.showToast("Order is already fully delivered!", "info");
      return;
    }

    const next = this.activeOrder.currentStage + 1;
    this.setSpecificStage(next);
  }

  setSpecificStage(stageNum) {
    if (!this.activeOrder) return;
    this.activeOrder.currentStage = stageNum;
    const now = new Date();
    const timeStr = this.formatTime(now);

    // Mark current stage in history
    if (this.activeOrder.stageHistory[stageNum]) {
      this.activeOrder.stageHistory[stageNum].time = timeStr;
      this.activeOrder.stageHistory[stageNum].completed = true;
    }

    // Update ETA countdown based on stage
    if (stageNum === 1) this.activeOrder.estimatedMinutes = 25;
    else if (stageNum === 2) this.activeOrder.estimatedMinutes = 22;
    else if (stageNum === 3) this.activeOrder.estimatedMinutes = 16;
    else if (stageNum === 4) this.activeOrder.estimatedMinutes = 10;
    else if (stageNum === 5) this.activeOrder.estimatedMinutes = 4;
    else if (stageNum === 6) {
      this.activeOrder.estimatedMinutes = 0;
      this.activeOrder.status = "completed";
      this.activeOrder.deliveredTime = timeStr;

      try {
        if (window.confetti) {
          window.confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });
        }
      } catch(e) {}
      this.showToast("🎉 Your food has arrived warm & fresh! Enjoy your meal!", "success");
    }

    // Crucial check: If reaching stage 4, alert the user about unlocked driver information!
    if (stageNum === 4) {
      this.showToast("🛵 Food picked up! Courier details and live contact are now unlocked!", "success");
    }

    this.saveState();
    this.initOrUpdateTrackingView();
  }

  toggleAutoAdvance() {
    this.isAutoAdvance = !this.isAutoAdvance;
    const btn = document.getElementById('btn-toggle-auto');
    if (btn) {
      btn.textContent = `Auto: ${this.isAutoAdvance ? 'ON' : 'OFF'}`;
      btn.classList.toggle('bg-emerald-100', this.isAutoAdvance);
    }

    if (this.isAutoAdvance) {
      this.startAutoAdvance();
      this.showToast("Auto-advance enabled: stages will transition automatically.", "info");
    } else {
      this.stopAutoAdvance();
      this.showToast("Auto-advance paused. Use manual stage buttons.", "info");
    }
  }

  startAutoAdvance() {
    this.stopAutoAdvance();
    this.autoAdvanceTimer = setInterval(() => {
      if (this.activeOrder && this.activeOrder.currentStage < 6 && this.isAutoAdvance) {
        this.advanceOrderStage();
      } else if (this.activeOrder && this.activeOrder.currentStage >= 6) {
        this.stopAutoAdvance();
      }
    }, 14000); // Advances stage every 14 seconds for a natural demo experience
  }

  stopAutoAdvance() {
    if (this.autoAdvanceTimer) {
      clearInterval(this.autoAdvanceTimer);
      this.autoAdvanceTimer = null;
    }
  }

  renderTrackingItemsList() {
    const container = document.getElementById('track-items-list');
    if (!container || !this.activeOrder) return;

    container.innerHTML = this.activeOrder.items.map(item => `
      <div class="py-2 flex items-center justify-between text-stone-700">
        <div class="flex items-center gap-2">
          <span class="font-bold text-[#FF5200]">${item.quantity}x</span>
          <span class="font-semibold">${item.name}</span>
          ${item.crust ? `<span class="text-stone-400">(${item.crust})</span>` : ''}
        </div>
        <span class="font-bold text-stone-900">$${(item.itemTotal * item.quantity).toFixed(2)}</span>
      </div>
    `).join('') + `
      <div class="py-2.5 flex items-center justify-between font-black text-sm text-stone-900 border-t border-stone-200 mt-2">
        <span>Grand Total Paid</span>
        <span class="text-[#FF5200]">$${this.activeOrder.bill.grandTotal.toFixed(2)}</span>
      </div>
    `;
  }

  // ================= ORDER CANCELLATION ENGINE =================
  openCancellationModal() {
    if (!this.activeOrder) return;
    const modal = document.getElementById('cancellation-modal');
    const warning = document.getElementById('cancel-modal-stage-warning');
    const notice = document.getElementById('cancel-refund-notice');

    const stage = this.activeOrder.currentStage;
    if (stage === 1 || stage === 2) {
      warning.textContent = "Eligible for 100% Instant Full Refund";
      notice.innerHTML = `
        <div class="text-emerald-700 font-bold mb-1">✓ Full Refund Guaranteed</div>
        <p>The restaurant has not yet started preparing your meal. <strong>$${this.activeOrder.bill.grandTotal.toFixed(2)}</strong> will be credited instantly back to your Craver Wallet / original payment method.</p>
      `;
    } else if (stage === 3) {
      warning.textContent = "Kitchen is Currently Cooking Your Food";
      notice.innerHTML = `
        <div class="text-amber-800 font-bold mb-1">⚠️ Food is in the Oven/Pan</div>
        <p>Chef is actively woodfiring your meal. Cancelling now will still grant a <strong>100% full courtesy refund</strong> of $${this.activeOrder.bill.grandTotal.toFixed(2)} as part of our Customer Delight Policy.</p>
      `;
    } else {
      warning.textContent = "Courier Has Already Picked Up Food";
      notice.innerHTML = `
        <div class="text-red-700 font-bold mb-1">⚠️ Food is Out for Delivery</div>
        <p>The rider is already en route. Confirming cancellation will recall the courier and credit your refund to wallet.</p>
      `;
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  closeCancellationModal() {
    const modal = document.getElementById('cancellation-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  confirmCancellation() {
    if (!this.activeOrder) return;
    const reasonSelect = document.getElementById('cancel-reason-select');
    const reason = reasonSelect ? reasonSelect.value : "Customer request";

    const now = new Date();
    const cancelTime = this.formatTime(now);

    this.activeOrder.status = "cancelled";
    this.activeOrder.cancellationReason = reason;
    this.activeOrder.cancelledTime = cancelTime;
    this.activeOrder.refundAmount = this.activeOrder.bill.grandTotal;

    this.showToast(`Order #${this.activeOrder.id} cancelled. Refund of $${this.activeOrder.refundAmount.toFixed(2)} credited!`, "info");

    this.closeCancellationModal();
    this.stopAutoAdvance();

    // Reset active order and hide nav track button
    this.activeOrder = null;
    const trackBtn = document.getElementById('nav-track-btn');
    if (trackBtn) {
      trackBtn.classList.add('hidden');
      trackBtn.classList.remove('flex');
    }

    this.saveState();
    this.updateOrdersBadge();
    this.showOrdersView();
  }

  // ================= ORDERS HISTORY TAB =================
  filterOrdersTab(tab) {
    this.currentOrdersTab = tab;
    document.querySelectorAll('.orders-tab-btn').forEach(btn => {
      btn.classList.remove('active', 'bg-orange-100', 'text-orange-700');
      btn.classList.add('text-stone-600');
      if (btn.dataset.tab === tab) {
        btn.classList.add('active', 'bg-orange-100', 'text-orange-700');
        btn.classList.remove('text-stone-600');
      }
    });
    this.renderOrdersHistory();
  }

  updateOrdersBadge() {
    const badge = document.getElementById('orders-badge');
    if (badge) badge.textContent = this.ordersHistory.length;
  }

  renderOrdersHistory() {
    const container = document.getElementById('orders-history-list');
    if (!container) return;

    let orders = [...this.ordersHistory];
    if (this.currentOrdersTab === 'active') {
      orders = orders.filter(o => o.status === 'in-progress');
    } else if (this.currentOrdersTab === 'completed') {
      orders = orders.filter(o => o.status === 'completed');
    } else if (this.currentOrdersTab === 'cancelled') {
      orders = orders.filter(o => o.status === 'cancelled');
    }

    if (orders.length === 0) {
      container.innerHTML = `
        <div class="bg-white rounded-3xl p-12 text-center border border-stone-200/80">
          <div class="w-14 h-14 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center mx-auto mb-3 text-2xl">📋</div>
          <h4 class="text-base font-bold text-stone-800">No ${this.currentOrdersTab} orders found</h4>
          <p class="text-xs text-stone-400 mt-1">Explore our restaurants to order your next meal!</p>
          <button onclick="app.showExploreView()" class="mt-4 bg-[#FF5200] text-white text-xs font-bold px-4 py-2 rounded-xl">Browse Restaurants</button>
        </div>
      `;
      return;
    }

    container.innerHTML = orders.map(ord => {
      let statusBadge = "";
      if (ord.status === 'in-progress') {
        statusBadge = `<span class="bg-orange-100 text-[#FF5200] font-black text-[10px] px-2.5 py-1 rounded-full uppercase flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-orange-500 animate-ping"></span> Live: Stage ${ord.currentStage}/6</span>`;
      } else if (ord.status === 'completed') {
        statusBadge = `<span class="bg-emerald-100 text-emerald-800 font-black text-[10px] px-2.5 py-1 rounded-full uppercase">✓ Delivered</span>`;
      } else if (ord.status === 'cancelled') {
        statusBadge = `<span class="bg-red-100 text-red-700 font-black text-[10px] px-2.5 py-1 rounded-full uppercase">❌ Cancelled</span>`;
      }

      return `
        <div class="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div class="flex items-start gap-4">
            <div class="w-14 h-14 rounded-2xl overflow-hidden bg-stone-100 flex-shrink-0 border border-stone-200">
              <img src="${ord.restaurant.image}" class="w-full h-full object-cover" />
            </div>

            <div>
              <div class="flex items-center gap-2 mb-1">
                <span class="text-xs font-mono font-bold text-stone-500">#${ord.id}</span>
                ${statusBadge}
              </div>
              <h4 class="text-base font-bold font-heading text-stone-900">${ord.restaurant.name}</h4>
              <p class="text-xs text-stone-500 mt-0.5">${ord.placedDate} • ${ord.placedTime} • ${ord.items.length} Items</p>
              
              ${ord.status === 'cancelled' ? `
                <div class="mt-2 text-[11px] bg-red-50 text-red-700 px-3 py-1 rounded-xl inline-block font-medium">
                  Reason: ${ord.cancellationReason || "Changed mind"} • Refund: $${ord.refundAmount.toFixed(2)} Credited
                </div>
              ` : ''}
            </div>
          </div>

          <div class="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-stone-100">
            <div class="text-base font-black text-stone-900">$${ord.bill.grandTotal.toFixed(2)}</div>
            
            <div class="flex items-center gap-2">
              ${ord.status === 'in-progress' ? `
                <button 
                  onclick="app.resumeTracking('${ord.id}')"
                  class="bg-[#FF5200] hover:bg-orange-600 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition"
                >
                  Track Live 🛵
                </button>
              ` : `
                <button 
                  onclick="app.reorderItems('${ord.id}')"
                  class="bg-stone-100 hover:bg-orange-50 text-stone-800 hover:text-[#FF5200] text-xs font-bold px-3.5 py-2 rounded-xl transition"
                >
                  Reorder 🔄
                </button>
              `}
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  resumeTracking(orderId) {
    const order = this.ordersHistory.find(o => o.id === orderId);
    if (order) {
      this.activeOrder = order;
      this.switchView('tracking');
    }
  }

  reorderItems(orderId) {
    const order = this.ordersHistory.find(o => o.id === orderId);
    if (!order) return;
    this.cart = [...order.items];
    this.cartRestaurantId = order.restaurant.id;
    this.saveState();
    this.updateCartUI();
    this.toggleCart(true);
    this.showToast("Items added back to your cart!", "success");
  }

  // ================= SIMULATED PHONE CALL & DRIVER MESSAGING =================
  startPhoneCall(driverName, driverPhoto) {
    const modal = document.getElementById('call-modal');
    document.getElementById('call-driver-name').textContent = driverName;
    document.getElementById('call-driver-img').src = driverPhoto;
    this.callSeconds = 0;

    modal.classList.remove('hidden');
    modal.classList.add('flex');

    this.callTimerInterval = setInterval(() => {
      this.callSeconds++;
      const mins = String(Math.floor(this.callSeconds / 60)).padStart(2, '0');
      const secs = String(this.callSeconds % 60).padStart(2, '0');
      document.getElementById('call-timer').textContent = `${mins}:${secs}`;
    }, 1000);
  }

  endPhoneCall() {
    clearInterval(this.callTimerInterval);
    const modal = document.getElementById('call-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    this.showToast("Call ended.", "info");
  }

  openDriverChat(driverName, driverPhoto) {
    const modal = document.getElementById('driver-chat-modal');
    document.getElementById('chat-driver-name').textContent = driverName;
    document.getElementById('chat-driver-avatar').src = driverPhoto;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  closeDriverChat() {
    const modal = document.getElementById('driver-chat-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  sendDriverMessage() {
    const input = document.getElementById('driver-chat-input');
    const msg = input ? input.value.trim() : "";
    if (!msg) return;

    const container = document.getElementById('driver-chat-messages');
    container.innerHTML += `
      <div class="chat-bubble-user p-3 max-w-[85%] self-end ml-auto">
        ${msg}
      </div>
    `;
    input.value = "";
    container.scrollTop = container.scrollHeight;

    // Simulated driver automatic reply
    setTimeout(() => {
      container.innerHTML += `
        <div class="chat-bubble-bot p-3 max-w-[85%] text-stone-800">
          Got it! I am just 3 minutes away from your apartment block. See you soon! 🛵
        </div>
      `;
      container.scrollTop = container.scrollHeight;
    }, 1500);
  }

  // ================= AI CHATBOT ("BiteBot") =================
  toggleChatbot(forceState) {
    this.isChatbotOpen = forceState !== undefined ? forceState : !this.isChatbotOpen;
    const panel = document.getElementById('chatbot-panel');
    if (this.isChatbotOpen) {
      panel.classList.remove('hidden');
    } else {
      panel.classList.add('hidden');
    }
  }

  openChatbotWithQuery(type) {
    this.toggleChatbot(true);
    if (type === 'order-status') {
      this.sendBotSuggested("Where is my order right now?");
    }
  }

  sendBotSuggested(text) {
    this.processChatbotQuery(text);
  }

  sendChatbotMessage() {
    const input = document.getElementById('chatbot-input');
    const query = input ? input.value.trim() : "";
    if (!query) return;
    input.value = "";
    this.processChatbotQuery(query);
  }

  processChatbotQuery(query) {
    const container = document.getElementById('chatbot-messages');
    if (!container) return;

    // Append user message
    container.innerHTML += `
      <div class="chat-bubble-user p-3 max-w-[85%] self-end ml-auto leading-relaxed">
        ${query}
      </div>
    `;
    container.scrollTop = container.scrollHeight;

    // Generate intelligent response based on application context
    setTimeout(() => {
      const responseHtml = this.generateBotResponse(query);
      container.innerHTML += `
        <div class="chat-bubble-bot p-3.5 max-w-[90%] text-stone-800 shadow-sm leading-relaxed">
          ${responseHtml}
        </div>
      `;
      container.scrollTop = container.scrollHeight;
    }, 600);
  }

  generateBotResponse(q) {
    const lower = q.toLowerCase();
    const order = this.activeOrder;

    // 1. Order Status & Location Queries
    if (lower.includes('where') || lower.includes('status') || lower.includes('order right now') || lower.includes('stage')) {
      if (!order) {
        return `You don't have any active order right now. Would you like me to recommend dishes from <strong>Bella Napoli</strong> or <strong>Smash & Sizzle</strong>?`;
      }
      
      const stageNames = {
        1: "Stage 1: Placed & transmitted to kitchen",
        2: "Stage 2: Restaurant accepted order",
        3: "Stage 3: Food is getting prepared in the kitchen 🍳",
        4: "Stage 4: Freshly picked up by delivery hero 🛵",
        5: "Stage 5: Out for delivery and on the road",
        6: "Stage 6: Successfully delivered! 🎉"
      };

      return `
        📦 <strong>Live Order #${order.id} Status:</strong><br>
        • Current Stage: <strong>${stageNames[order.currentStage]}</strong><br>
        • Restaurant: ${order.restaurant.name}<br>
        • Delivery ETA: <strong>${order.estimatedMinutes} mins</strong> (by ${order.estimatedArrival})<br>
        • Destination: ${order.address.street}<br><br>
        ${order.currentStage < 4 
          ? `<em>🔒 Driver information will unlock automatically upon kitchen pickup!</em>` 
          : `<em>🛵 Driver ${order.driver.name} is on the way with your thermal carrier!</em>`}
      `;
    }

    // 2. Delivery Driver Privacy Policy Queries
    if (lower.includes('driver') || lower.includes('delivery guy') || lower.includes('hidden') || lower.includes('phone') || lower.includes('rider')) {
      if (!order || order.currentStage < 4) {
        return `
          🔒 <strong>Delivery Guy Information Policy:</strong><br>
          For driver safety and dispatch coordination, courier contact details, photo, and vehicle registration number are <strong>only made available once food has been picked up from the restaurant</strong>.<br><br>
          As soon as Stage 4 is reached, you will be able to call and chat directly with your assigned rider!
        `;
      } else {
        return `
          🛵 Your courier is <strong>${order.driver.name}</strong> (★ ${order.driver.rating}) riding a <strong>${order.driver.vehicle}</strong>.<br>
          You can use the <strong>"Call"</strong> or <strong>"Chat"</strong> buttons directly on your live tracking screen!
        `;
      }
    }

    // 3. Cancellation & Refund Queries
    if (lower.includes('cancel') || lower.includes('refund')) {
      if (!order) {
        return `You don't have an active order to cancel. All past cancelled orders have had 100% of their refunds credited back to your wallet!`;
      }
      return `
        ❌ <strong>Cancellation Policy:</strong><br>
        • Within Stage 1 & 2: <strong>100% instant full refund</strong>.<br>
        • During Stage 3 (Cooking): 100% courtesy refund credited to Craver Wallet.<br><br>
        <button onclick="app.openCancellationModal(); app.toggleChatbot(false);" class="bg-red-500 text-white font-bold px-3 py-1.5 rounded-lg text-xs mt-1">
          Open Cancellation Screen
        </button>
      `;
    }

    // 4. Food Delay or Complaint
    if (lower.includes('delay') || lower.includes('late') || lower.includes('taking long') || lower.includes('slow')) {
      return `
        Oh no, we are truly sorry for the wait! High kitchen demand can occasionally add a few minutes. Here is a <strong>$5.00 Courtesy Voucher</strong> code: <span class="bg-amber-100 text-amber-800 font-mono font-bold px-2 py-0.5 rounded">SORRY5</span> to apply to your next cart!
      `;
    }

    // 5. Food Recommendations
    if (lower.includes('recommend') || lower.includes('spicy') || lower.includes('hungry') || lower.includes('food') || lower.includes('best')) {
      return `
        🌶️ <strong>Top Craver Recommendations for You:</strong><br>
        1. <strong>Diavola Spicy Salami Pizza</strong> ($18.90) from <em>Bella Napoli</em><br>
        2. <strong>Double Truffle Smash Burger</strong> ($15.90) from <em>Smash & Sizzle</em><br>
        3. <strong>Signature 18-Hour Tonkotsu Ramen</strong> ($18.20) from <em>Tokyo Umami</em><br>
        4. <strong>Old Delhi Butter Chicken</strong> ($18.50) from <em>The Royal Saffron</em><br><br>
        Use code <strong>HUNGRY50</strong> for 50% off!
      `;
    }

    // Default friendly response
    return `
      I'm here to help with anything food-related! You can ask me:
      <ul class="list-disc pl-4 mt-1 space-y-0.5">
        <li>"Where is my order right now?"</li>
        <li>"Why is driver info locked before pickup?"</li>
        <li>"How do I cancel my order?"</li>
        <li>"Recommend something spicy!"</li>
      </ul>
    `;
  }

  // ================= ADDRESS SELECTION =================
  openAddressModal() {
    const modal = document.getElementById('address-modal');
    const container = document.getElementById('saved-addresses-list');
    if (!container) return;

    container.innerHTML = this.savedAddresses.map(addr => `
      <div 
        onclick="app.selectAddress('${addr.id}')"
        class="p-3.5 rounded-2xl border ${this.currentAddress.id === addr.id ? 'border-[#FF5200] bg-orange-50/60' : 'border-stone-200 hover:border-orange-300'} cursor-pointer flex items-center justify-between transition"
      >
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
            ${addr.tag === 'Home' ? '🏠' : '🏢'}
          </div>
          <div>
            <h4 class="text-xs font-bold text-stone-900">${addr.tag}</h4>
            <p class="text-xs text-stone-500">${addr.street}, ${addr.city}</p>
          </div>
        </div>
        ${this.currentAddress.id === addr.id ? `<span class="text-xs font-bold text-[#FF5200]">✓ Active</span>` : ''}
      </div>
    `).join('');

    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  closeAddressModal() {
    const modal = document.getElementById('address-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  selectAddress(addrId) {
    const found = this.savedAddresses.find(a => a.id === addrId);
    if (found) {
      this.currentAddress = found;
      this.updateAddressNavUI();
      this.closeAddressModal();
      this.saveState();
      this.showToast(`Delivery location set to ${found.tag}`, "info");
    }
  }

  updateAddressNavUI() {
    const tagEl = document.getElementById('nav-address-tag');
    const streetEl = document.getElementById('nav-address-street');
    if (tagEl) tagEl.textContent = this.currentAddress.tag;
    if (streetEl) streetEl.textContent = this.currentAddress.street;
  }

  // ================= GLOBAL SEARCH =================
  handleSearch(query) {
    const dropdown = document.getElementById('search-dropdown');
    if (!dropdown) return;

    const q = query.trim().toLowerCase();
    if (!q) {
      dropdown.classList.add('hidden');
      return;
    }

    const matchedRestaurants = this.restaurants.filter(r => 
      r.name.toLowerCase().includes(q) || r.cuisine.toLowerCase().includes(q)
    );

    const matchedDishes = [];
    this.restaurants.forEach(r => {
      r.menu.forEach(dish => {
        if (dish.name.toLowerCase().includes(q) || dish.description.toLowerCase().includes(q) || dish.category.toLowerCase().includes(q)) {
          matchedDishes.push({ dish, restaurant: r });
        }
      });
    });

    if (matchedRestaurants.length === 0 && matchedDishes.length === 0) {
      dropdown.innerHTML = `<div class="p-4 text-xs text-stone-400 text-center">No dishes or restaurants found for "${query}"</div>`;
      dropdown.classList.remove('hidden');
      return;
    }

    dropdown.innerHTML = `
      ${matchedRestaurants.length > 0 ? `
        <div class="p-2 border-b border-stone-100">
          <span class="text-[10px] font-bold text-stone-400 uppercase tracking-wider px-2">Restaurants</span>
          ${matchedRestaurants.slice(0, 3).map(r => `
            <div onclick="app.openRestaurant('${r.id}'); document.getElementById('search-dropdown').classList.add('hidden');" class="flex items-center gap-3 p-2 hover:bg-orange-50 rounded-xl cursor-pointer">
              <img src="${r.image}" class="w-8 h-8 rounded-lg object-cover">
              <div>
                <h5 class="text-xs font-bold text-stone-900">${r.name}</h5>
                <p class="text-[10px] text-stone-400">${r.cuisine}</p>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${matchedDishes.length > 0 ? `
        <div class="p-2">
          <span class="text-[10px] font-bold text-stone-400 uppercase tracking-wider px-2">Dishes</span>
          ${matchedDishes.slice(0, 4).map(item => `
            <div onclick="app.openRestaurant('${item.restaurant.id}'); document.getElementById('search-dropdown').classList.add('hidden');" class="flex items-center justify-between p-2 hover:bg-orange-50 rounded-xl cursor-pointer">
              <div class="flex items-center gap-2.5">
                <img src="${item.dish.image}" class="w-8 h-8 rounded-lg object-cover">
                <div>
                  <h5 class="text-xs font-bold text-stone-900">${item.dish.name}</h5>
                  <p class="text-[10px] text-orange-600">${item.restaurant.name}</p>
                </div>
              </div>
              <span class="text-xs font-bold text-stone-900">$${item.dish.price.toFixed(2)}</span>
            </div>
          `).join('')}
        </div>
      ` : ''}
    `;

    dropdown.classList.remove('hidden');
  }

  // ================= TOAST NOTIFICATIONS =================
  showToast(message, type = "info") {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `transform transition-all duration-300 translate-y-2 opacity-0 px-4 py-3 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2.5 border pointer-events-auto ${
      type === 'success' 
        ? 'bg-emerald-600 text-white border-emerald-500' 
        : type === 'error'
        ? 'bg-red-600 text-white border-red-500'
        : 'bg-stone-900 text-white border-stone-800'
    }`;

    toast.innerHTML = `
      <span>${type === 'success' ? '✓' : type === 'error' ? '⚠️' : 'ℹ️'}</span>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-2', 'opacity-0');
      toast.classList.add('translate-y-0', 'opacity-100');
    });

    setTimeout(() => {
      toast.classList.remove('translate-y-0', 'opacity-100');
      toast.classList.add('translate-y-2', 'opacity-0');
      setTimeout(() => toast.remove(), 300);
    }, 3800);
  }
}

// Instantiate Global App
const app = new CraverApp();
window.app = app;
