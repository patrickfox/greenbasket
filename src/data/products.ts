import { Product } from '../types';

function padToMin(items: Product[], min: number): Product[] {
  const result = [...items];
  let i = 0;
  while (result.length < min) {
    const source = items[i % items.length];
    result.push({ ...source, id: `${source.id}_${Math.floor(result.length / items.length)}` });
    i++;
  }
  return result;
}

const fruitsBase: Product[] = [
  {
    id: 'f1',
    name: 'Green Basket Fresh Cut Pineapple, 20 oz',
    price: 4.98,
    unit: 'each',
    pricePerUnit: '$0.25/oz',
    imageSrc: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=200&h=200&fit=crop',
    location: 'Produce, front wall',
  },
  {
    id: 'f2',
    name: 'Organic Fuji Apples, 3 lb bag',
    price: 5.48,
    unit: 'bag',
    pricePerUnit: '$1.83/lb',
    imageSrc: 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=200&h=200&fit=crop',
    badge: 'Organic',
    location: 'Produce, front wall',
  },
  {
    id: 'f3',
    name: "Driscoll's Strawberries, 16 oz",
    price: 3.98,
    unit: 'each',
    pricePerUnit: '$0.25/oz',
    imageSrc: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=200&h=200&fit=crop',
    location: 'Produce, front wall',
  },
  {
    id: 'f4',
    name: 'Hass Avocados, each',
    price: 0.98,
    unit: 'each',
    pricePerUnit: '$0.98 ea',
    imageSrc: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=200&h=200&fit=crop',
    location: 'Produce, front wall',
  },
  {
    id: 'f5',
    name: 'Blueberries, 18 oz',
    price: 5.98,
    unit: 'each',
    pricePerUnit: '$0.33/oz',
    imageSrc: 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?w=200&h=200&fit=crop',
    location: 'Produce, front wall',
  },
  {
    id: 'f6',
    name: 'Navel Oranges, 4 lb bag',
    price: 4.48,
    unit: 'bag',
    pricePerUnit: '$1.12/lb',
    imageSrc: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=200&h=200&fit=crop',
    location: 'Produce, front wall',
  },
];

export const fruits = padToMin(fruitsBase, 20);

const vegetablesBase: Product[] = [
  {
    id: 'v1',
    name: 'Organic Broccoli Crowns, per lb',
    price: 1.78,
    unit: 'lb',
    pricePerUnit: '$1.78/lb',
    imageSrc: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=200&h=200&fit=crop',
    badge: 'Organic',
    location: 'Produce, front wall',
  },
  {
    id: 'v2',
    name: 'Roma Tomatoes, per lb',
    price: 1.48,
    unit: 'lb',
    pricePerUnit: '$1.48/lb',
    imageSrc: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=200&h=200&fit=crop',
    location: 'Produce, front wall',
  },
  {
    id: 'v3',
    name: 'Baby Carrots, 16 oz',
    price: 2.28,
    unit: 'each',
    pricePerUnit: '$0.14/oz',
    imageSrc: 'https://images.unsplash.com/photo-1447175008436-054170c2e979?w=200&h=200&fit=crop',
    location: 'Produce, front wall',
  },
  {
    id: 'v4',
    name: 'Organic Spinach, 10 oz',
    price: 3.48,
    unit: 'each',
    pricePerUnit: '$0.35/oz',
    imageSrc: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=200&h=200&fit=crop',
    badge: 'Organic',
    location: 'Produce, front wall',
  },
  {
    id: 'v5',
    name: 'Sweet Potatoes, per lb',
    price: 0.98,
    unit: 'lb',
    pricePerUnit: '$0.98/lb',
    imageSrc: 'https://images.unsplash.com/photo-1673533537845-7f7498faf85f?w=200&h=200&fit=crop',
    location: 'Produce, front wall',
  },
  {
    id: 'v6',
    name: 'Yellow Onions, 3 lb bag',
    price: 2.98,
    unit: 'bag',
    pricePerUnit: '$0.99/lb',
    imageSrc: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=200&h=200&fit=crop',
    location: 'Produce, front wall',
  },
];

export const vegetables = padToMin(vegetablesBase, 20);

const bakeryBase: Product[] = [
  {
    id: 'b1',
    name: 'Sourdough Round Loaf',
    price: 4.98,
    unit: 'each',
    pricePerUnit: '$4.98 ea',
    imageSrc: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&h=200&fit=crop',
    location: 'Bakery',
  },
  {
    id: 'b2',
    name: 'Blueberry Muffins, 4 ct',
    price: 4.78,
    unit: 'each',
    pricePerUnit: '$1.20 ea',
    imageSrc: 'https://images.unsplash.com/photo-1637087788449-222cf1da072a?w=200&h=200&fit=crop',
    location: 'Bakery',
  },
  {
    id: 'b3',
    name: 'Butter Croissants, 6 ct',
    price: 4.98,
    unit: 'each',
    pricePerUnit: '$0.83 ea',
    imageSrc: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=200&h=200&fit=crop',
    location: 'Bakery',
  },
  {
    id: 'b4',
    name: 'Whole Wheat Sandwich Bread',
    price: 3.78,
    unit: 'each',
    pricePerUnit: '$3.78 ea',
    imageSrc: 'https://images.unsplash.com/photo-1598373182133-52452f7691ef?w=200&h=200&fit=crop',
    location: 'Bakery',
  },
  {
    id: 'b5',
    name: 'Cinnamon Rolls, 4 ct',
    price: 5.98,
    unit: 'each',
    pricePerUnit: '$1.50 ea',
    imageSrc: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=200&h=200&fit=crop',
    location: 'Bakery',
  },
  {
    id: 'b6',
    name: 'Plain Bagels, 6 ct',
    price: 3.98,
    unit: 'each',
    pricePerUnit: '$0.66 ea',
    imageSrc: 'https://images.unsplash.com/photo-1775911189121-e8caae0f991b?w=200&h=200&fit=crop',
    location: 'Bakery',
  },
];

export const bakery = padToMin(bakeryBase, 20);
