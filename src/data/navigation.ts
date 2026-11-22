import { NavCategory } from '../types';

export const navCategories: NavCategory[] = [
  {
    id: 'shop',
    label: 'Shop',
    columns: [
      {
        heading: 'SHOP ALL',
        links: [
          { label: 'Weekly Deals', href: '#' },
          { label: 'New Arrivals', href: '#' },
          { label: 'Best Sellers', href: '#' },
          { label: 'Clearance', href: '#' },
          { label: 'Seasonal Items', href: '#' },
        ],
      },
      {
        heading: 'SHOP BY DIET',
        links: [
          { label: 'Organic', href: '#' },
          { label: 'Gluten-Free', href: '#' },
          { label: 'Vegan', href: '#' },
          { label: 'Keto-Friendly', href: '#' },
          { label: 'Diabetic-Friendly', href: '#' },
        ],
      },
      {
        heading: 'QUICK PICKS',
        links: [
          { label: 'Easy Dinners', href: '#' },
          { label: 'Meal Kits', href: '#' },
          { label: 'Snack Bundles', href: '#' },
          { label: 'Local Favorites', href: '#' },
          { label: 'Gift Baskets', href: '#' },
        ],
      },
      {
        heading: 'SERVICES',
        links: [
          { label: 'Home Delivery', href: '#' },
          { label: 'Curbside Pickup', href: '#' },
          { label: 'In-Store Shopping', href: '#' },
          { label: 'Gift Cards', href: '#' },
          { label: 'Catering', href: '#' },
        ],
      },
    ],
    promo: {
      headline: 'Fresh Savings Every Week',
      body: 'Up to 30% off seasonal produce and local favorites',
      ctaLabel: 'Shop Deals',
    },
  },
  {
    id: 'produce',
    label: 'Produce',
    columns: [
      {
        heading: 'VEGETABLES',
        links: [
          { label: 'Leafy Greens', href: '#' },
          { label: 'Root Vegetables', href: '#' },
          { label: 'Squash & Gourds', href: '#' },
          { label: 'Peppers & Onions', href: '#' },
          { label: 'Mushrooms', href: '#' },
        ],
      },
      {
        heading: 'FRUITS',
        links: [
          { label: 'Citrus Fruits', href: '#' },
          { label: 'Berries & Grapes', href: '#' },
          { label: 'Tropical Fruits', href: '#' },
          { label: 'Apples & Pears', href: '#' },
          { label: 'Stone Fruits', href: '#' },
        ],
      },
      {
        heading: 'HERBS & MORE',
        links: [
          { label: 'Fresh Herbs', href: '#' },
          { label: 'Sprouts & Microgreens', href: '#' },
          { label: 'Pre-Cut Produce', href: '#' },
          { label: 'Garlic & Ginger', href: '#' },
          { label: 'Edamame & Peas', href: '#' },
        ],
      },
      {
        heading: 'SPECIALTY',
        links: [
          { label: 'Organic Produce', href: '#' },
          { label: 'Local Farm Picks', href: '#' },
          { label: 'Heirloom Varieties', href: '#' },
          { label: 'Exotic Produce', href: '#' },
          { label: 'Seasonal Items', href: '#' },
        ],
      },
    ],
    promo: {
      headline: 'Farm to Table Freshness',
      body: 'New organic arrivals sourced daily from local farms',
      ctaLabel: 'Shop Produce',
    },
  },
  {
    id: 'meat',
    label: 'Meat & Seafood',
    columns: [
      {
        heading: 'BEEF & LAMB',
        links: [
          { label: 'Ground Beef', href: '#' },
          { label: 'Steaks & Roasts', href: '#' },
          { label: 'Lamb Chops', href: '#' },
          { label: 'Stew Meats', href: '#' },
          { label: 'Burgers & Patties', href: '#' },
        ],
      },
      {
        heading: 'POULTRY',
        links: [
          { label: 'Chicken Breasts', href: '#' },
          { label: 'Whole Chicken', href: '#' },
          { label: 'Turkey', href: '#' },
          { label: 'Ground Poultry', href: '#' },
          { label: 'Duck & Game', href: '#' },
        ],
      },
      {
        heading: 'PORK',
        links: [
          { label: 'Pork Chops', href: '#' },
          { label: 'Bacon & Sausage', href: '#' },
          { label: 'Ham', href: '#' },
          { label: 'Ribs & Belly', href: '#' },
          { label: 'Pulled Pork', href: '#' },
        ],
      },
      {
        heading: 'SEAFOOD',
        links: [
          { label: 'Salmon & Tuna', href: '#' },
          { label: 'Shrimp & Scallops', href: '#' },
          { label: 'White Fish', href: '#' },
          { label: 'Shellfish', href: '#' },
          { label: 'Smoked Fish', href: '#' },
        ],
      },
    ],
    promo: {
      headline: 'Fresh & Sustainably Sourced',
      body: 'Wild-caught and responsibly raised, delivered fresh daily',
      ctaLabel: 'Shop Meat & Seafood',
    },
  },
  {
    id: 'bakery',
    label: 'Bakery',
    columns: [
      {
        heading: 'BREADS',
        links: [
          { label: 'Sourdough', href: '#' },
          { label: 'Whole Grain', href: '#' },
          { label: 'Baguettes', href: '#' },
          { label: 'Rolls & Buns', href: '#' },
          { label: 'Rye & Multigrain', href: '#' },
        ],
      },
      {
        heading: 'PASTRIES',
        links: [
          { label: 'Croissants', href: '#' },
          { label: 'Muffins & Scones', href: '#' },
          { label: 'Danishes', href: '#' },
          { label: 'Donuts', href: '#' },
          { label: 'Cinnamon Rolls', href: '#' },
        ],
      },
      {
        heading: 'SWEETS',
        links: [
          { label: 'Layer Cakes', href: '#' },
          { label: 'Pies & Tarts', href: '#' },
          { label: 'Cookies', href: '#' },
          { label: 'Brownies', href: '#' },
          { label: 'Seasonal Specialties', href: '#' },
        ],
      },
      {
        heading: 'SPECIALTY',
        links: [
          { label: 'Gluten-Free Bakery', href: '#' },
          { label: 'Vegan Baked Goods', href: '#' },
          { label: 'Custom Orders', href: '#' },
          { label: 'Mini Pastries', href: '#' },
          { label: 'Breakfast Breads', href: '#' },
        ],
      },
    ],
    promo: {
      headline: 'Baked Fresh Every Morning',
      body: 'Order custom cakes and pastries for any occasion',
      ctaLabel: 'Shop Bakery',
    },
  },
  {
    id: 'beverages',
    label: 'Beverages',
    columns: [
      {
        heading: 'HOT DRINKS',
        links: [
          { label: 'Coffee Beans', href: '#' },
          { label: 'Ground Coffee', href: '#' },
          { label: 'Tea & Herbal', href: '#' },
          { label: 'Espresso', href: '#' },
          { label: 'Hot Cocoa', href: '#' },
        ],
      },
      {
        heading: 'COLD DRINKS',
        links: [
          { label: 'Fresh Juice', href: '#' },
          { label: 'Sparkling Water', href: '#' },
          { label: 'Iced Tea', href: '#' },
          { label: 'Lemonade', href: '#' },
          { label: 'Cold Brew', href: '#' },
        ],
      },
      {
        heading: 'ENERGY & MORE',
        links: [
          { label: 'Energy Drinks', href: '#' },
          { label: 'Sports Drinks', href: '#' },
          { label: 'Beer & Cider', href: '#' },
          { label: 'Wine & Spirits', href: '#' },
          { label: 'Kombucha', href: '#' },
        ],
      },
      {
        heading: 'HEALTH',
        links: [
          { label: 'Non-Dairy Milk', href: '#' },
          { label: 'Protein Shakes', href: '#' },
          { label: 'Coconut Water', href: '#' },
          { label: 'Electrolyte Drinks', href: '#' },
          { label: 'Smoothie Kits', href: '#' },
        ],
      },
    ],
    promo: {
      headline: 'Stock Up & Save Big',
      body: 'Mix any 6 bottles and save 20% on your order',
      ctaLabel: 'Shop Beverages',
    },
  },
];
