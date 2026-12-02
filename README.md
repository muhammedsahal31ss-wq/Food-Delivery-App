# 🍔 Craver - Express Food Delivery Web Application

Craver is a modern, responsive food delivery application built with appetite-stimulating visual design, real-time stage tracking, interactive GPS route mapping, delivery partner privacy lock & unlock mechanics, order management & cancellation, and an AI customer support chatbot.

---

## 🌟 Key Features

### 1. 🍽️ Appetite-Stimulating UI & High-Resolution Culinary Photography
- **Warm, Hunger-Inducing Color Palette**: Saffron flame orange (`#FF5200`), spicy crimson (`#E23744`), golden amber (`#FFB703`), fresh basil green (`#10B981`), and warm cream surfaces (`#FFFBF5`).
- **Curated Multi-Cuisine Restaurants**:
  - *Bella Napoli Woodfired Pizzeria* (Neapolitan Pizzas, Pasta, Tiramisù)
  - *Smash & Sizzle Craft Burger Co.* (Double Truffle Smash, Nashville Hot Chicken, Loaded Fries)
  - *Tokyo Umami Ramen & Sushi Bar* (18-Hour Tonkotsu Ramen, Salmon Dragon Roll, Gyoza)
  - *The Royal Saffron Indian Kitchen* (Old Delhi Butter Chicken, Dum Biryani, Gulab Jamun)
  - *Green Harvest Superfood Bowls* (Amazonian Acai Bowls, Quinoa Buddha Bowls)
  - *Sweet Temptations Artisan Pâtisserie* (Belgian Lava Cake, Berry Waffle Towers)
- **Comprehensive Dish Customizer**:
  - Crust & portion selections (Thin & Airy, Multigrain, Deep Dish, etc.)
  - Gourmet add-ons (Extra Burrata, Truffle Aioli, Smoked Bacon)
  - Spice level indicators (Mild, Medium, Fiery 🌶️)
  - Dietary labels (Veg 🌱 / Non-Veg 🔺)
  - Custom kitchen notes for the chef.

### 2. ⏱️ Real-Time Order & Location Tracking (Exact Stages & Times)
Tracks every milestone with exact timestamps:
1. **Stage 1: Order Placed** (e.g. 15:40:12) — Order received and sent to restaurant.
2. **Stage 2: Kitchen Confirmed** (e.g. 15:41:00) — Restaurant accepts and queues order.
3. **Stage 3: Food Getting Prepared** (e.g. 15:42:15) — Live cooking animation, oven progress bar, prep countdown timer ("Chef Luca is woodfiring your pizza at 450°C").
4. **Stage 4: Food Picked Up by Hero** (e.g. 15:52:00) — Packed in thermal insulated bag.
5. **Stage 5: Out for Delivery** (e.g. 15:55:30) — Live courier GPS movement on interactive Leaflet map, speed (32 km/h), distance remaining HUD.
6. **Stage 6: Delivered** (e.g. 16:05:00) — Doorstep arrival, celebration confetti, and delivery receipt.

### 3. 🔒 Delivery Guy Information Unlock Mechanics (Crucial Rule)
*As specified in your requirements: courier details are strictly protected before pickup.*
- **Stages 1 to 3 (Placed, Confirmed, Food Preparing)**:
  - Driver card is locked with a protective shield and amber dashed border.
  - Driver photo is masked with a secure padlock.
  - Name and phone are masked (`Alex M••••••`, `+1 (555) •••-••••`).
  - Notice clearly states: *"Driver contact, live photo, and vehicle registration unlock automatically the moment your food is picked up from the restaurant."*
  - Call Driver button is disabled.
- **Stage 4 onwards (Picked Up & Out for Delivery)**:
  - Card unlocks with glowing emerald animation!
  - Courier photo, verified badge, rating (4.95 ★, 1,840+ deliveries) revealed.
  - Name: **Alex Martinez**
  - Vehicle: **Honda Activa E-Scooter • NY-842-EKV**
  - Sanitization status: **Insulated Thermal Bag • Body Temp: 98.4°F**
  - Interactive **"Call Driver"** button (opens an in-app simulated phone call screen with timer and controls).
  - Interactive **"Chat Driver"** button (opens live driver messenger).

### 4. 🗺️ Interactive Live Map (Leaflet.js)
- Restaurant marker (pizza/fork pin with popup).
- Delivery address marker (home pin with street info).
- Animated courier marker with pulsing radar effect.
- Courier moves along the polyline route waypoints as stages advance.
- Live GPS Heads-Up Display (HUD) showing speed and distance to delivery.

### 5. ❌ Order Management & Cancellation Engine
- Active Orders tracker & Past Orders history.
- **Cancellation Policy**:
  - Stage 1 or 2: 100% immediate full refund to Craver Wallet / original payment method.
  - Stage 3: Friendly warning that kitchen is currently cooking, but allows full courtesy cancellation under our Customer Delight guarantee.
  - Stage 4/5: Delivery in-progress notice.
- Cancellation reason dropdown selector.
- Order is updated to "Cancelled", refund amount logged, and added to the Orders history.

### 6. 🤖 AI Customer Support Chatbot ("BiteBot")
- Floating chat trigger in bottom-right corner.
- Context-aware intelligence:
  - *"Where is my order right now?"* — Checks active order stage, returns exact ETA and rider status.
  - *"Why are driver details hidden?"* — Explains the pickup safety unlock protocol.
  - *"How do I cancel my order?"* — Explains refund rules and provides a 1-click cancel shortcut.
  - *"Recommend something spicy!"* — Suggests dishes with direct cart links.
  - *"Food is taking too long"* — Apologizes and awards a `$5` courtesy discount code `SORRY5`.

---

## 🚀 How to Run the App

### Option A: Using the Python Server (Recommended)
From the project directory:
```bash
python server.py
```
Then open your browser at:
```
http://localhost:8080
```

### Option B: Direct Browser Launch
Because the app is built as a clean, dependency-free web application, you can also open `index.html` directly in Google Chrome, Microsoft Edge, or Firefox!

---

## 📁 File Structure
```
food-delivery-app/
├── index.html        # Main Single-Page Application interface
├── app.js            # Core application state, tracking, simulation, chatbot
├── data.js           # Curated restaurants, menus, dishes, coupons, drivers
├── styles.css        # Appetite colors, custom animations (cooking pan, radar, glow)
├── server.py         # Lightweight Python web server
└── README.md         # Documentation & guide
```
