export interface Category {
  id: string
  name: string
  emoji: string
}

export interface Product {
  id: number
  name: string
  unit: string
  price: number
  mrp: number
  category: string
  emoji: string
  color: string
  tag: string
}

export const categories: Category[] = [
  { id: 'all', name: 'All', emoji: '🛍️' },
  { id: 'fruits', name: 'Fruits', emoji: '🍎' },
  { id: 'dairy', name: 'Dairy', emoji: '🥛' },
  { id: 'snacks', name: 'Snacks', emoji: '🍿' },
  { id: 'drinks', name: 'Drinks', emoji: '🥤' },
  { id: 'bakery', name: 'Bakery', emoji: '🍞' },
  { id: 'staples', name: 'Staples', emoji: '🌾' },
]

export const products: Product[] = [
  { id: 1, name: 'Farm fresh bananas', unit: '6 pcs', price: 42, mrp: 55, category: 'fruits', emoji: '🍌', color: '#fff0cf', tag: 'Bestseller' },
  { id: 2, name: 'Red apples', unit: '4 pcs', price: 119, mrp: 149, category: 'fruits', emoji: '🍎', color: '#ffe3e0', tag: '10 min' },
  { id: 3, name: 'Amul Taaza milk', unit: '500 ml', price: 29, mrp: 32, category: 'dairy', emoji: '🥛', color: '#e5f2ff', tag: 'Daily essential' },
  { id: 4, name: 'Farm eggs', unit: '6 pcs', price: 54, mrp: 65, category: 'dairy', emoji: '🥚', color: '#fff4d9', tag: 'Fresh' },
  { id: 5, name: 'Classic potato chips', unit: '52 g', price: 20, mrp: 20, category: 'snacks', emoji: '🥔', color: '#fff0d9', tag: 'Popular' },
  { id: 6, name: 'Chocolate cookies', unit: '200 g', price: 45, mrp: 60, category: 'snacks', emoji: '🍪', color: '#f5e8dc', tag: '25% off' },
  { id: 7, name: 'Orange juice', unit: '1 L', price: 99, mrp: 120, category: 'drinks', emoji: '🧃', color: '#ffeddc', tag: 'No added sugar' },
  { id: 8, name: 'Sparkling water', unit: '750 ml', price: 45, mrp: 55, category: 'drinks', emoji: '🫧', color: '#e2f6f5', tag: 'Chilled' },
  { id: 9, name: 'Whole wheat bread', unit: '400 g', price: 42, mrp: 48, category: 'bakery', emoji: '🍞', color: '#f6e8d2', tag: 'Baked today' },
  { id: 10, name: 'Butter croissant', unit: '2 pcs', price: 79, mrp: 95, category: 'bakery', emoji: '🥐', color: '#fff0d1', tag: 'Freshly baked' },
  { id: 11, name: 'Premium basmati rice', unit: '1 kg', price: 135, mrp: 160, category: 'staples', emoji: '🍚', color: '#f1eee3', tag: 'Pantry pick' },
  { id: 12, name: 'Toor dal', unit: '500 g', price: 78, mrp: 90, category: 'staples', emoji: '🫘', color: '#f7e8d4', tag: 'Everyday value' },
]