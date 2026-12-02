// data.js - Curated Restaurants, Menus, Food Imagery and App Configuration

const RESTAURANTS_DATA = [
  {
    id: "rest-1",
    name: "Bella Napoli Woodfired Pizzeria",
    cuisine: "Italian • Neapolitan Pizza • Pasta",
    rating: 4.9,
    reviewCount: 3840,
    deliveryTime: "20-30",
    distance: "1.8 km",
    priceRange: "$$",
    priceForTwo: "$28 for two",
    badge: "Chef's Choice",
    discount: "50% OFF up to $12",
    minOrder: 15,
    address: "42 Little Italy Way, Culinary District",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1000&q=80",
    bannerImage: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
    hygieneRating: "5-Star Gold Certified",
    prepTimeAvg: "15 mins",
    coordinates: { lat: 40.7128, lng: -74.0060 },
    menu: [
      {
        id: "dish-101",
        name: "Authentic Margherita D.O.P.",
        category: "Pizzas",
        price: 16.50,
        rating: 4.9,
        reviews: 1420,
        isVeg: true,
        isBestseller: true,
        spiceLevel: 0,
        calories: "780 kcal",
        description: "San Marzano tomatoes, fresh Fior di Latte mozzarella, fragrant basil leaves, and cold-pressed extra virgin olive oil on slow-fermented woodfired crust.",
        image: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Classic Neapolitan (Thin & Airy)", "Rustic Multigrain (+ $2.00)", "Cheese Stuffed Crust (+ $3.50)"],
          toppings: ["Extra Buffalo Mozzarella (+ $2.50)", "Roasted Garlic (+ $1.00)", "Kalamata Olives (+ $1.50)", "Fresh Burrata (+ $4.00)"]
        }
      },
      {
        id: "dish-102",
        name: "Diavola Spicy Salami Pizza",
        category: "Pizzas",
        price: 18.90,
        rating: 4.8,
        reviews: 980,
        isVeg: false,
        isBestseller: true,
        spiceLevel: 2,
        calories: "890 kcal",
        description: "Artisan spicy Calabrian salami, crushed San Marzano tomato sauce, mozzarella, chili honey drizzle, and fresh oregano.",
        image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Classic Neapolitan", "Thin & Crispy Roman Style", "Double Dough Deep Dish (+ $3.00)"],
          toppings: ["Extra Jalapeños (+ $1.00)", "Calabrian Chili Oil (+ $1.50)", "Crispy Pepperoni (+ $2.50)"]
        }
      },
      {
        id: "dish-103",
        name: "Truffle Mushroom Fettuccine",
        category: "Pasta & Mains",
        price: 19.50,
        rating: 4.9,
        reviews: 730,
        isVeg: true,
        isBestseller: false,
        spiceLevel: 0,
        calories: "720 kcal",
        description: "Fresh hand-rolled fettuccine tossed in rich black winter truffle cream, wild porcini mushrooms, and aged 24-month Parmigiano-Reggiano.",
        image: "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Regular Al Dente", "Gluten-Free Penne (+ $2.00)"],
          toppings: ["Shaved Black Truffle (+ $5.00)", "Grilled Chicken Breast (+ $4.00)", "Garlic Focaccia Side (+ $3.00)"]
        }
      },
      {
        id: "dish-104",
        name: "Crispy Bruschetta Pomodoro",
        category: "Starters",
        price: 9.80,
        rating: 4.7,
        reviews: 520,
        isVeg: true,
        isBestseller: false,
        spiceLevel: 0,
        calories: "340 kcal",
        description: "Toasted country sourdough ciabatta rubbed with garlic, topped with heirloom cherry tomatoes, basil, and aged balsamic glaze.",
        image: "https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Standard Ciabatta"],
          toppings: ["Prosciutto Crudo (+ $3.50)", "Goat Cheese Crumble (+ $2.00)"]
        }
      },
      {
        id: "dish-105",
        name: "Classic Italian Tiramisù",
        category: "Desserts",
        price: 8.50,
        rating: 5.0,
        reviews: 1850,
        isVeg: true,
        isBestseller: true,
        spiceLevel: 0,
        calories: "460 kcal",
        description: "Espresso-soaked Savoiardi ladyfingers layered with creamy mascarpone zabaglione, dusted with Valrhona bitter cocoa powder.",
        image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Single Cup Portion", "Sharing Jar (+ $6.00)"],
          toppings: ["Extra Espresso Shot (+ $1.50)", "Chocolate Shavings (+ $1.00)"]
        }
      }
    ]
  },
  {
    id: "rest-2",
    name: "Smash & Sizzle Craft Burger Co.",
    cuisine: "American • Gourmet Smash Burgers • Shakes",
    rating: 4.8,
    reviewCount: 4210,
    deliveryTime: "15-25",
    distance: "1.2 km",
    priceRange: "$$",
    priceForTwo: "$24 for two",
    badge: "Trending Hot",
    discount: "Free Cheesy Fries on $25+",
    minOrder: 12,
    address: "88 Broadway Ave, Midtown Grill Yard",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1000&q=80",
    bannerImage: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1200&q=80",
    hygieneRating: "5-Star Gold Certified",
    prepTimeAvg: "12 mins",
    coordinates: { lat: 40.7160, lng: -74.0010 },
    menu: [
      {
        id: "dish-201",
        name: "The Double Truffle Smash Burger",
        category: "Burgers",
        price: 15.90,
        rating: 4.9,
        reviews: 2100,
        isVeg: false,
        isBestseller: true,
        spiceLevel: 1,
        calories: "920 kcal",
        description: "Two crispy-edged Angus beef patties, melted aged cheddar, caramelized shallots, sautéed brown mushrooms, and black truffle aioli on toasted potato brioche.",
        image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Potato Brioche Bun", "Lettuce Wrap (Low Carb)", "Gluten-Free Bun (+ $2.00)"],
          toppings: ["Applewood Smoked Bacon (+ $2.50)", "Extra Patty (+ $3.50)", "Fried Free-Range Egg (+ $1.50)", "Pickled Jalapeños (+ $1.00)"]
        }
      },
      {
        id: "dish-202",
        name: "Nashville Hot Crispy Chicken Burger",
        category: "Burgers",
        price: 14.80,
        rating: 4.8,
        reviews: 1640,
        isVeg: false,
        isBestseller: true,
        spiceLevel: 3,
        calories: "850 kcal",
        description: "Buttermilk fried organic chicken thigh dipped in fiery cayenne butter glaze, dill pickles, vinegar slaw, and smoked secret ranch.",
        image: "https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Brioche Bun", "Sesame Bun"],
          toppings: ["Double Spice Dust (+ $0.50)", "Extra Secret Sauce (+ $1.00)", "Melted Pepper Jack (+ $1.50)"]
        }
      },
      {
        id: "dish-203",
        name: "Parmesan Truffle Loaded Fries",
        category: "Sides",
        price: 7.90,
        rating: 4.8,
        reviews: 1100,
        isVeg: true,
        isBestseller: true,
        spiceLevel: 0,
        calories: "480 kcal",
        description: "Hand-cut crispy skin-on fries tossed in white truffle oil, grated Pecorino Romano, fresh chives, and garlic aioli dip.",
        image: "https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Regular Basket", "Mega Sharing Tub (+ $4.00)"],
          toppings: ["Warm Cheddar Sauce (+ $2.00)", "Bacon Bits (+ $1.50)"]
        }
      },
      {
        id: "dish-204",
        name: "Salted Caramel Speculoos Thickshake",
        category: "Beverages",
        price: 6.90,
        rating: 4.9,
        reviews: 870,
        isVeg: true,
        isBestseller: false,
        spiceLevel: 0,
        calories: "540 kcal",
        description: "Madagascan vanilla bean gelato churned with Biscoff cookie spread, sea salt caramel swirl, and whipped mascarpone cream.",
        image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Regular 16oz", "Large 24oz (+ $2.00)"],
          toppings: ["Whipped Cream", "Crushed Oreo Topping (+ $1.00)"]
        }
      }
    ]
  },
  {
    id: "rest-3",
    name: "Tokyo Umami Ramen & Sushi Bar",
    cuisine: "Japanese • Tonkotsu Ramen • Nigiri & Rolls",
    rating: 4.9,
    reviewCount: 3120,
    deliveryTime: "25-35",
    distance: "2.4 km",
    priceRange: "$$$",
    priceForTwo: "$36 for two",
    badge: "Michelin Recommended",
    discount: "20% OFF with Code UMAMI20",
    minOrder: 20,
    address: "15 Sakura Street, East Village",
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1000&q=80",
    bannerImage: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1200&q=80",
    hygieneRating: "5-Star Gold Certified",
    prepTimeAvg: "18 mins",
    coordinates: { lat: 40.7180, lng: -74.0120 },
    menu: [
      {
        id: "dish-301",
        name: "Signature 18-Hour Tonkotsu Ramen",
        category: "Ramen",
        price: 18.20,
        rating: 4.9,
        reviews: 1800,
        isVeg: false,
        isBestseller: true,
        spiceLevel: 1,
        calories: "820 kcal",
        description: "Rich 18-hour simmered pork bone broth, artisan springy noodles, slow-braised chashu pork belly, ajitsuke tamago egg, nori, black garlic oil, and scallions.",
        image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Firm Noodles (Kata-me)", "Normal Noodles", "Soft Noodles"],
          toppings: ["Extra Chashu (2 slices) (+ $3.50)", "Extra Marinated Ramen Egg (+ $2.00)", "Bamboo Shoots Menma (+ $1.50)", "Spicy Rayu Chili Oil (+ $1.00)"]
        }
      },
      {
        id: "dish-302",
        name: "Dragon Salmon Avocado Roll (8 pcs)",
        category: "Sushi",
        price: 16.80,
        rating: 4.8,
        reviews: 940,
        isVeg: false,
        isBestseller: true,
        spiceLevel: 1,
        calories: "510 kcal",
        description: "Crispy tempura prawn and cucumber wrapped with fresh Atlantic salmon, sliced avocado, tobiko orange caviar, and unagi glaze drizzle.",
        image: "https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["8 Pieces Standard", "12 Pieces Combo (+ $6.00)"],
          toppings: ["Spicy Mayo Sauce", "Extra Fresh Wasabi (+ $1.00)", "Pickled Ginger (+ $0.50)"]
        }
      },
      {
        id: "dish-303",
        name: "Pan-Fried Pork & Scallion Gyoza",
        category: "Appetizers",
        price: 8.90,
        rating: 4.7,
        reviews: 670,
        isVeg: false,
        isBestseller: false,
        spiceLevel: 0,
        calories: "380 kcal",
        description: "6 handmade crispy-bottomed dumplings stuffed with tender minced pork, spring cabbage, ginger, served with rayu sesame soy dipping sauce.",
        image: "https://images.unsplash.com/photo-1498654896293-37aacf113fd9?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Crispy Pan-Fried", "Steamed (Tender)"],
          toppings: ["Extra Gyoza Dipping Sauce (+ $0.50)", "Sweet Chili Rayu (+ $1.00)"]
        }
      }
    ]
  },
  {
    id: "rest-4",
    name: "The Royal Saffron Indian Kitchen",
    cuisine: "North Indian • Mughlai • Clay Oven Tandoor",
    rating: 4.8,
    reviewCount: 2950,
    deliveryTime: "30-40",
    distance: "3.1 km",
    priceRange: "$$",
    priceForTwo: "$30 for two",
    badge: "Award Winner",
    discount: "Flat 40% OFF up to $15",
    minOrder: 15,
    address: "102 Spice Bazaar Road, Heritage Quarter",
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1000&q=80",
    bannerImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
    hygieneRating: "5-Star Gold Certified",
    prepTimeAvg: "20 mins",
    coordinates: { lat: 40.7090, lng: -73.9980 },
    menu: [
      {
        id: "dish-401",
        name: "Old Delhi Butter Chicken (Murgh Makhani)",
        category: "Mains & Curries",
        price: 18.50,
        rating: 5.0,
        reviews: 2400,
        isVeg: false,
        isBestseller: true,
        spiceLevel: 1,
        calories: "780 kcal",
        description: "Charcoal-smoked tandoori chicken simmered in an indulgent satin sauce of vine tomatoes, cashews, dairy cream, and dried fenugreek leaves.",
        image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Mild & Creamy", "Medium Desi Spicy", "Fiery Hot"],
          toppings: ["Butter Garlic Naan (+ $3.50)", "Steamed Basmati Rice (+ $3.00)", "Raita Yogurt Side (+ $2.00)"]
        }
      },
      {
        id: "dish-402",
        name: "Hyderabadi Dum Gosht Biryani",
        category: "Rice & Biryani",
        price: 19.90,
        rating: 4.9,
        reviews: 1720,
        isVeg: false,
        isBestseller: true,
        spiceLevel: 2,
        calories: "890 kcal",
        description: "Fragrant long-grain aged basmati rice slow-cooked in a sealed handi with succulent tender lamb pieces, saffron milk, mint, and fried onions.",
        image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Lamb / Mutton", "Tender Chicken", "Paneer Tikka (Veg)"],
          toppings: ["Extra Salan Gravy (+ $1.50)", "Cucumber Mint Raita (+ $2.00)", "Boiled Egg (+ $1.00)"]
        }
      },
      {
        id: "dish-403",
        name: "Amritsari Paneer Tikka (6 pcs)",
        category: "Starters",
        price: 14.50,
        rating: 4.8,
        reviews: 890,
        isVeg: true,
        isBestseller: false,
        spiceLevel: 2,
        calories: "520 kcal",
        description: "Fresh cottage cheese cubes marinated in spiced hung yogurt, mustard oil, and carom seeds, skewered with bell peppers and roasted over glowing coals.",
        image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Clay Oven Roasted"],
          toppings: ["Mint Coriander Chutney (+ $0.50)", "Pickled Onion Rings (+ $1.00)"]
        }
      },
      {
        id: "dish-404",
        name: "Warm Gulab Jamun with Pistachio (3 pcs)",
        category: "Desserts",
        price: 6.50,
        rating: 4.9,
        reviews: 1100,
        isVeg: true,
        isBestseller: true,
        spiceLevel: 0,
        calories: "380 kcal",
        description: "Golden fried milk-solid dumplings soaked in warm rosewater and green cardamom sugar syrup, garnished with slivered Iranian pistachios.",
        image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Standard (3 pcs)", "Sharing Box (6 pcs) (+ $5.00)"],
          toppings: ["Vanilla Bean Ice Cream Scoop (+ $2.50)"]
        }
      }
    ]
  },
  {
    id: "rest-5",
    name: "Green Harvest Superfood & Acai",
    cuisine: "Healthy • Organic Bowls • Smoothies & Cold Press",
    rating: 4.7,
    reviewCount: 1650,
    deliveryTime: "15-25",
    distance: "1.5 km",
    priceRange: "$$",
    priceForTwo: "$22 for two",
    badge: "100% Organic",
    discount: "Free Cold-Pressed Shot with Bowls",
    minOrder: 12,
    address: "77 Wellness Boulevard, Green Lane",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1000&q=80",
    bannerImage: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1200&q=80",
    hygieneRating: "5-Star Gold Certified",
    prepTimeAvg: "10 mins",
    coordinates: { lat: 40.7145, lng: -74.0080 },
    menu: [
      {
        id: "dish-501",
        name: "Amazonian Wild Acai Super Bowl",
        category: "Acai Bowls",
        price: 13.50,
        rating: 4.9,
        reviews: 950,
        isVeg: true,
        isBestseller: true,
        spiceLevel: 0,
        calories: "390 kcal",
        description: "Organic wild acai purée blended with banana, topped with gluten-free almond granola, strawberries, blueberries, chia seeds, and raw organic honeycomb drizzle.",
        image: "https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Regular 14oz Bowl", "Super Fuel 20oz (+ $3.00)"],
          toppings: ["Organic Almond Butter (+ $1.50)", "Plant Protein Scoop (+ $2.00)", "Cacao Nibs (+ $1.00)"]
        }
      },
      {
        id: "dish-502",
        name: "Rainbow Quinoa & Roasted Veggie Buddha Bowl",
        category: "Warm Bowls",
        price: 14.80,
        rating: 4.8,
        reviews: 620,
        isVeg: true,
        isBestseller: true,
        spiceLevel: 0,
        calories: "490 kcal",
        description: "Tricolor organic quinoa, roasted sweet potatoes, crispy chickpeas, baby spinach, Haas avocado, purple cabbage, and creamy lemon tahini dressing.",
        image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Warm Quinoa Base", "Cauliflower Rice (Keto)", "Wild Brown Rice"],
          toppings: ["Grilled Organic Tofu (+ $2.50)", "Free-Range Poached Egg (+ $1.50)", "Extra Avocado (+ $2.00)"]
        }
      }
    ]
  },
  {
    id: "rest-6",
    name: "Sweet Temptations Artisan Pâtisserie",
    cuisine: "French Desserts • Waffles • Gourmet Gelato",
    rating: 4.9,
    reviewCount: 3890,
    deliveryTime: "15-20",
    distance: "1.1 km",
    priceRange: "$$",
    priceForTwo: "$20 for two",
    badge: "Sugar Rush",
    discount: "Buy 1 Get 1 on Belgian Waffles",
    minOrder: 10,
    address: "23 Rue Macaron, Sweet Square",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=80",
    bannerImage: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=1200&q=80",
    hygieneRating: "5-Star Gold Certified",
    prepTimeAvg: "10 mins",
    coordinates: { lat: 40.7110, lng: -74.0040 },
    menu: [
      {
        id: "dish-601",
        name: "Warm Belgian Dark Chocolate Lava Cake",
        category: "Cakes & Pastries",
        price: 9.50,
        rating: 5.0,
        reviews: 2150,
        isVeg: true,
        isBestseller: true,
        spiceLevel: 0,
        calories: "520 kcal",
        description: "70% single-origin Belgian dark chocolate cake with a molten oozing center, served with a scoop of Madagascan bourbon vanilla bean gelato.",
        image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Single Volcano Cake", "Double Volcano with Extra Sauce (+ $4.50)"],
          toppings: ["Salted Caramel Core (+ $1.50)", "Extra Vanilla Gelato Scoop (+ $2.50)"]
        }
      },
      {
        id: "dish-602",
        name: "Wild Berry Butter Waffle Tower",
        category: "Waffles",
        price: 11.20,
        rating: 4.8,
        reviews: 1420,
        isVeg: true,
        isBestseller: true,
        spiceLevel: 0,
        calories: "580 kcal",
        description: "Golden crispy Brussels butter waffle stacked high with fresh raspberries, blueberries, maple butter syrup, and whipped double cream.",
        image: "https://images.unsplash.com/photo-1562376552-0d160a2f238d?auto=format&fit=crop&w=800&q=80",
        options: {
          crusts: ["Classic Brussels Crisp", "Chocolate Chip Waffle (+ $1.50)"],
          toppings: ["Nutella Drizzle (+ $1.50)", "Strawberries (+ $1.00)"]
        }
      }
    ]
  }
];

// Delivery Driver profiles
const DELIVERY_PARTNERS = [
  {
    id: "driver-1",
    name: "Alex Martinez",
    phone: "+1 (555) 392-8192",
    rating: 4.95,
    deliveriesCount: 1840,
    vehicle: "Honda Activa E-Scooter • Matte Silver",
    licensePlate: "NY-842-EKV",
    photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    badge: "Super Delivery Hero ⚡",
    safetyGear: "Insulated Thermal Bag • Vaccinated & Sanitized",
    temperature: "98.4°F (Checked Today)"
  },
  {
    id: "driver-2",
    name: "Samantha Chen",
    phone: "+1 (555) 714-2940",
    rating: 4.98,
    deliveriesCount: 2410,
    vehicle: "Vespa Primavera 150 • Sunset Coral",
    licensePlate: "NY-619-BTR",
    photo: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
    badge: "5-Star Express Rider ⭐",
    safetyGear: "Sealed Hot-Carrier • Contactless Certified",
    temperature: "98.2°F (Checked Today)"
  }
];

// Available coupon codes
const PROMO_COUPONS = {
  "HUNGRY50": { discountPercent: 50, maxDiscount: 15, minOrder: 20, desc: "50% OFF up to $15 on orders above $20" },
  "FEAST20": { discountPercent: 20, maxDiscount: 10, minOrder: 15, desc: "20% OFF up to $10 on all restaurants" },
  "FREEDEL": { freeDelivery: true, minOrder: 15, desc: "Free Delivery on orders above $15" },
  "CRAVE10": { discountFlat: 10, minOrder: 30, desc: "Flat $10 OFF on orders above $30" },
  "SORRY5": { discountFlat: 5, minOrder: 10, desc: "$5 Support Apology Courtesy Voucher" }
};

// Customer saved addresses
const SAVED_ADDRESSES = [
  {
    id: "addr-home",
    tag: "Home",
    street: "Apartment 7B, 245 Magnolia Blossom Court",
    city: "New York, NY 10013",
    coordinates: { lat: 40.7142, lng: -73.9950 },
    instructions: "Leave at door, please don't ring doorbell (baby sleeping)"
  },
  {
    id: "addr-work",
    tag: "Office",
    street: "Floor 14, 500 Hudson Technology Tower",
    city: "New York, NY 10014",
    coordinates: { lat: 40.7290, lng: -74.0070 },
    instructions: "Reception desk drop-off with security"
  }
];
