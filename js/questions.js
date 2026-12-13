/* ===== DATASETS — edit numbers here. Answers are calculated from these values. =====
   Rules: values must be whole numbers >= 0. Percent datasets must total 100.
   After editing, run:  node tests/test-math.js
   (Question sentences live in js/levels/*.js and js/assessment.js.) */
window.PPQ = window.PPQ || {};
(function () {
  const set = (title, unit, pairs) => ({
    title, unit,
    items: pairs.map(([label, value, color]) => ({ id: label.toLowerCase(), label, value, color }))
  });
  const Y = '#FFC83D', R = '#F05B45', B = '#73C8F2', G = '#68B96B', O = '#FF9D42', P = '#B79BE8';

  PPQ.DATA = {
    // Level 1
    calcA: set('Favorite Pizza Flavors', 'votes', [['Cheese', 10, Y], ['Pepperoni', 15, R], ['Hawaiian', 5, B]]),
    calcB: set('Lunch Time Orders', 'votes', [['Cheese', 12, Y], ['Pepperoni', 18, R], ['Hawaiian', 10, B]]),
    // Level 2 (keep every angle a multiple of 6 degrees so it can be built exactly)
    builder: set('Customer Flavor Survey', 'votes', [['Cheese', 12, Y], ['Pepperoni', 9, R], ['Hawaiian', 6, B], ['Vegetable', 3, G]]),
    // Level 3
    detective: set('Favorite Flavors of 60 Customers', 'votes', [['Cheese', 18, Y], ['Pepperoni', 21, R], ['Hawaiian', 15, B], ['Vegetable', 6, G]]),
    // Level 4
    sales: set('Pizzas Sold This Week', 'pizzas', [['Monday', 20, Y], ['Tuesday', 35, R], ['Wednesday', 15, B], ['Thursday', 30, G]]),
    online: set('Online App Orders', 'orders', [['Cheese', 45, Y], ['Pepperoni', 60, R], ['Hawaiian', 30, B], ['Vegetable', 25, G]]),
    branches: { title: 'Weekend Sales by Branch', columns: ['Castle Branch', 'River Branch'],
      rows: [['Saturday', 42, 38], ['Sunday', 36, 47]] },
    // Level 5 (percentages)
    investigate: set('Which Flavor Do Customers Prefer?', '%', [['Cheese', 40, Y], ['Pepperoni', 30, R], ['Hawaiian', 20, B], ['Vegetable', 10, G]]),
    // Level 6 (percentages)
    festival: set('Festival Flavor Survey', '%', [['Cheese', 35, Y], ['Pepperoni', 30, R], ['Hawaiian', 20, B], ['Vegetable', 15, G]]),
    festivalCustomers: 200,
    festivalVisitors: 600,
    slicesPerPizza: 8,

    // Final assessment (form A) and research tests (form B)
    formA: {
      calc: set('Favorite Drinks', 'votes', [['Juice', 18, O], ['Water', 12, B], ['Milk', 6, P]]),
      build: set('Favorite Toppings', 'votes', [['Mushroom', 20, P], ['Ham', 12, R], ['Pineapple', 8, Y]]),
      read: set('Class Pizza Vote', '%', [['Cheese', 25, Y], ['Pepperoni', 45, R], ['Hawaiian', 20, B], ['Vegetable', 10, G]]),
      digital: set('Pizza App Orders', 'orders', [['Friday', 48, Y], ['Saturday', 65, R], ['Sunday', 52, B]]),
      infer: set('Dessert Pizza Survey', '%', [['Chocolate', 50, O], ['Mango', 30, Y], ['Banana', 20, G]]),
      solve: set('School Fair Orders', '%', [['Cheese', 40, Y], ['Pepperoni', 35, R], ['Hawaiian', 25, B]]),
      solveTotal: 120
    },
    formB: {
      calc: set('Favorite Snacks', 'votes', [['Fries', 20, Y], ['Fruit', 15, G], ['Bread', 5, O]]),
      build: set('Favorite Sauces', 'votes', [['Tomato', 15, R], ['Cream', 9, Y], ['Pesto', 6, G]]),
      read: set('Canteen Pizza Vote', '%', [['Cheese', 35, Y], ['Pepperoni', 15, R], ['Hawaiian', 40, B], ['Vegetable', 10, G]]),
      digital: set('Delivery Orders', 'orders', [['Monday', 33, Y], ['Tuesday', 58, R], ['Wednesday', 41, B]]),
      infer: set('Drink Survey', '%', [['Juice', 60, O], ['Water', 25, B], ['Milk', 15, P]]),
      solve: set('Party Orders', '%', [['Cheese', 45, Y], ['Pepperoni', 30, R], ['Hawaiian', 25, B]]),
      solveTotal: 80
    }
  };
})();
