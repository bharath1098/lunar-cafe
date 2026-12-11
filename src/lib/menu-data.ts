import type { MenuItem } from "./types";

let _id = 1;
const id = () => `mi-${_id++}`;

function item(
  partial: Omit<MenuItem, "id" | "available"> & { available?: boolean },
): MenuItem {
  return { available: true, ...partial, id: id() };
}

const vegChicken = (veg: number, chicken: number) => [
  { id: "veg", label: "Veg", price: veg },
  { id: "chicken", label: "Chicken", price: chicken },
];

const paneerChicken = (paneer: number, chicken: number) => [
  { id: "paneer", label: "Paneer", price: paneer },
  { id: "chicken", label: "Chicken", price: chicken },
];

const vegChickenPrawns = (veg: number, chicken: number, prawns: number) => [
  { id: "veg", label: "Veg", price: veg },
  { id: "chicken", label: "Chicken", price: chicken },
  { id: "prawns", label: "Prawns", price: prawns },
];

const vegEggChickenPrawns = (
  veg: number,
  egg: number,
  chicken: number,
  prawns: number,
) => [
  { id: "veg", label: "Veg", price: veg },
  { id: "egg", label: "Egg", price: egg },
  { id: "chicken", label: "Chicken", price: chicken },
  { id: "prawns", label: "Prawns", price: prawns },
];

const vegChickenPrawnsFish = (
  veg: number,
  chicken: number,
  prawns: number,
  fish: number,
) => [
  { id: "veg", label: "Veg", price: veg },
  { id: "chicken", label: "Chicken", price: chicken },
  { id: "prawns", label: "Prawns", price: prawns },
  { id: "fish", label: "Fish", price: fish },
];

const vegChickenKeema = (veg: number, chicken: number, keema: number) => [
  { id: "veg", label: "Veg", price: veg },
  { id: "chicken", label: "Chicken", price: chicken },
  { id: "keema", label: "Keema", price: keema },
];

/** First install only. A saved menu is not replaced unless you run `npm run menu:apply`. */
export const MENU_SEED_VERSION = 4;

const OMELETTE = "Served with toast and parsley butter";
const BREAD = [{ id: "bread", label: "Bread", options: ["Brown", "White"] }];

export const SEED_MENU: MenuItem[] = [
  // All Day Breakfast
  item({ category: "All Day Breakfast · Omelettes", name: "Plain Omelette", description: OMELETTE, price: 260, isVeg: true }),
  item({ category: "All Day Breakfast · Omelettes", name: "Masala Omelette", description: OMELETTE, price: 280, isVeg: true }),
  item({ category: "All Day Breakfast · Omelettes", name: "Cheese Omelette", description: OMELETTE, price: 290, isVeg: true }),
  item({ category: "All Day Breakfast · Omelettes", name: "Spinach & Mushroom Feta", description: OMELETTE, price: 290, isVeg: true, isHighlighted: true }),
  item({ category: "All Day Breakfast · Omelettes", name: "Fried Egg", description: OMELETTE, price: 260, isVeg: true }),
  item({ category: "All Day Breakfast · Omelettes", name: "Sunny Side Up", description: OMELETTE, price: 260, isVeg: true }),
  item({ category: "All Day Breakfast · Omelettes", name: "Poached", description: OMELETTE, price: 260, isVeg: true }),
  item({ category: "All Day Breakfast · Omelettes", name: "Boiled", description: OMELETTE, price: 260, isVeg: true }),
  item({ category: "All Day Breakfast · Omelettes", name: "Bread Omelette", description: OMELETTE, price: 280, isVeg: true }),
  item({ category: "All Day Breakfast · Omelettes", name: "Scrambled Egg", description: OMELETTE, price: 280, isVeg: true }),

  item({
    category: "All Day Breakfast · Platters",
    name: "English Breakfast",
    description: "Choice of eggs, hash brown, chicken sausage, baked beans, sautéed mushroom, chicken bacon, grilled tomato, toast and parsley butter",
    price: 390,
  }),
  item({
    category: "All Day Breakfast · Platters",
    name: "Fruit Bowl",
    description: "Loaded with seasonal fruit",
    price: 280,
    isVeg: true,
  }),

  item({ category: "All Day Breakfast · Toasts", name: "Avocado Toast", description: "Smashed avocado on toasted bread", price: 390, isVeg: true }),
  item({ category: "All Day Breakfast · Toasts", name: "Scrambled Egg Toast", description: "Scrambled eggs on toast", price: 340, isVeg: true }),
  item({ category: "All Day Breakfast · Toasts", name: "Ghee Roasted Chicken Toast", description: "Ghee roasted chicken on toast", price: 360 }),

  item({ category: "All Day Breakfast · French Toast", name: "Classic French Toast", description: "Egg-soaked bread, griddled until golden", price: 390, isVeg: true }),
  item({ category: "All Day Breakfast · French Toast", name: "Strawberry French Toast", description: "French toast with strawberries", price: 480, isVeg: true }),
  item({ category: "All Day Breakfast · French Toast", name: "Biscoff French Toast", description: "French toast with Biscoff", price: 490, isVeg: true }),

  // Soups
  
 
  item({
    category: "Soups",
    name: "Roasted Pumpkin & Carrot Soup",
    description: "Creamy pumpkin and carrot soup with herbs",
    price: 290,
    isVeg: true,
  }),
  item({
    category: "Soups",
    name: "Coriender and Drumstick Soup",
    description: "Creamy coriender and drumstick soup with herbs and spices",
    price: 360,
  }),
  item({
    category: "Soups",
    name: "Manchow Soup",
    description: "Spicy Indo-Chinese soup with chopped vegetables, soya sauce and aromatic spices",
    price: 360,
    variants: vegChicken(360, 380),
  }),

  // Salads
  item({
    category: "Salads",
    name: "Classic Caesar Salad",
    description: "Iceberg lettuce in creamy Caesar dressing with garlic, anchovy, parmesan and croutons",
    price: 410,
    variants: vegChicken(410, 440),
  }),
  item({
    category: "Salads",
    name: "Burrata Garden Salad",
    description: "Burrata, garden salad, cherry tomatoes, cucumber, red onion, olive oil, balsamic vinegar",
    price: 480,  
    isVeg: true,
  }),
  item({
    category: "Salads",
    name: "Mexican Corn Salad",
    description: "Mexican corn salad with Cilantro chilli lime dressing",
    price: 410,
    isVeg: true,
  }),
  item({
    category: "Salads",
    name: "Chicken protien and Egg Salad",
    description: "Chicken protien and egg salad with Chipotle chilli lime dressing",
    price: 460,
    isVeg: false,
  }),

  // Appetizers
  item({ category: "Appetizers", name: "Classic Fries", description: "Crispy golden fries", price: 360, isVeg: true }),
  item({ category: "Appetizers", name: "Peri-Peri Fries", description: "Fries with peri-peri seasoning", price: 380, isVeg: true }),
  item({ category: "Appetizers", name: "Cheese Loaded Fries", description: "Fries topped with cheese", price: 390, isVeg: true }),
  item({ category: "Appetizers", name: "Temupura Broccoli Fries", description: "Fries with temupura and broccoli", price: 390, isVeg: true }),
  item({ category: "Appetizers", name: "Cajun Spicy Potato Wedges", description: "Cajun spiced wedges", price: 380, isVeg: true }),
  item({ category: "Appetizers", name: "Plain Garlic Bread", description: "Toasted garlic bread", price: 340, isVeg: true }),
  item({ category: "Appetizers", name: "Cheese Chilli Garlic Bread", description: "Garlic bread with cheese and chilli", price: 360, isVeg: true }),
  item({ category: "Appetizers", name: "Peri-Peri Onion Rings", description: "Crispy onion rings", price: 380, isVeg: true }),
  item({ category: "Appetizers", name: "Paneer Popcorn", description: "Crispy paneer bites", price: 390, isVeg: true }),

  item({ category: "Appetizers", name: "Chicken Popcorn", description: "Crispy chicken bites", price: 410 }),
  item({ category: "Appetizers", name: "Barbeque Chicken Wings", description: "Crispy Barbeque chicken wings", price: 420 }),
  item({ category: "Appetizers", name: "Chicken Wings With Peri-Peri Dust", description: "Wings finished with peri-peri dust", price: 420 }),
  item({ category: "Appetizers", name: "Kaju Pepper Chicken", description: "Peppery kaju pepper chicken", price: 420 }),

  // Veg starters
  item({
    category: "Veg Starters",
    name: "Classic Hummus With Mini Grilled Pita",
    description: "Creamy hummus served with warm grilled pita",
    price: 460,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Mongolian Chilli Paneer",
    description: "Crispy paneer cubes in a spicy, tangy sauce with onions, bell peppers and garlic",
    price: 460,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Crispy Lotus Stem with Chilli Honey",
    description: "Crispy lotus stem with a sweet chilli zing",
    price: 460,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Salt and Pepper Mushrooms",
    description: "Salt and pepper mushrooms with garlic and herbs",
    price: 460,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Chermoula Paneer Tikka",
    description: "Paneer cubes in a spicy, tangy sauce with mint oil and chilli flakes",
    price: 480,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Truffle Malai Cheese Broccoli",
    description: "Truffle malai cheese broccoli with garlic and herbs",
    price: 460,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Quna Falafel",
    description: "Crunchy falafel with a sweet chilli zing",
    price: 460,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Peri-peri Pineapple",
    description: "Peri-peri pineapple with garlic and herbs",
    price: 460,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Avakaya oil and Avocado Taco",
    description: "Avakaya oil and avocado taco with garlic and herbs",
    price: 460,
    isVeg: true,
  }),
 

  // Non-veg starters

  item({
    category: "Non-Veg Starters",
    name: "Chipotle Chicken Tikka",
    description: "A fusion twist on the traditional favourite",
    price: 560,
    isHighlighted: true,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Burmese Chilli Chicken",
    description: "Burmese-style Chilli Chicken ",
    price: 480,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Parmesan Chicken Tikka",
    description: "Rich and Creamy Chicken Tikka with Herbs & Parmesan cheese and Finished with Smoky perfection",
    price: 560,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Shawarma Chicken Quesadilla",
    description: "The Delicious blend of Middle Eastern and Mexican flavours in one bite",
    price: 490
  }),
  
  item({
    category: "Non-Veg Starters",
    name: "Lamb Sleek with coriender chilli garlic Bread",
    description: "Lamb Sleek with coriender chilli garlic Bread", 
    price: 590,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Beetroot Taco with Shawarma kabab with ",
    description: "Beetroot Taco with Shawarma kabab with mint chutney", 
    price: 560,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Kung Pao Fried Fish",
    description: "Peanuts, chillies and aromatic spices",
    price: 580,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Amritsari Fish Tikka",
    description: "Tangy spiced fish, juicy inside", 
    price: 580,
  }),
  
  item({
    category: "Non-Veg Starters",
    name: "Japanese Shrimp Tempura With Miso Mayo",
    description: "Light, crispy tempura with a savoury miso mayo",
    price: 590,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Charred Shrimp with Mango Basil chilli lime sauce",
    description: "Charred Shrimp with Mango Basil chilli lime sauce",
    price: 590,
  }),

  // Burgers
  item({
    category: "Burgers",
    name: "Spicy Mac and Cheese Burger",
    description: "Spicy Mac and Cheese Burger with chilli lime sauce",
    price: 470,
    isVeg: true,
  }),
  item({
    category: "Burgers",
    name: "Curry Chicken Burger",
    description: "Curry Chicken Burger with curry sauce and cheese",
    price: 460,
  }),
  item({
    category: "Burgers",
    name: "Classic Chicken Cheese Patty Burger",
    description: "Classic Chicken Cheese Patty Burger with mayo and cheese",
    price: 460,
  }),
  item({
    category: "Burgers",
    name: "Fish & Chips Burger ",
    description: "Fish & Chips Burger with chips and tartar sauce",
    price: 490,
  }),

  // Sandwiches
  item({
    category: "Sandwiches",
    name: "Grilled Cheese Sandwich",
    description: "Grilled Cheese Sandwich with cheddar and mozzarella",
    price: 420,
    isVeg: true,
    choices: BREAD,
  }),
  item({
    category: "Sandwiches",
    name: "Pesto Mushroom Melt Sandwich",
    description: "Pesto Mushroom Melt Sandwich with pesto and mushrooms",
    price: 470,
    isVeg: true,
    choices: BREAD,
  }),
  item({
    category: "Sandwiches",
    name: "Spinach and Corn Sandwich",
    description: "Spinach and Corn Sandwich ",
    price: 410,
    isVeg: true,
    choices: BREAD,
  }),
  item({
    category: "Sandwiches",
    name: "Chipotle Chicken Sandwich",
    description: "Chipotle Chicken Sandwich with chipotle sauce and cheese",
    price: 460,
    choices: BREAD,
  }),
  

  // Panini
  item({
    category: "Panini",
    name: "BBQ Paneer",
    description: "Lettuce, soft paneer, BBQ sauce and mozzarella",
    price: 290,
    isVeg: true,
  }),
 
  // Pastas — one plate: pick a sauce, pick a shape, then veg / chicken / prawns
  item({
    category: "Pastas",
    name: "Pasta",
    description:
      "Choice of sauce: Alfredo, Arrabbiata, Pesto, Aglio Olio or Mamma Rosa. Pasta: Penne, Macroni, Fettuccini or Spaghetti.",
    price: 390,
    variants: vegChickenPrawns(390, 420, 480),
    choices: [
      {
        id: "sauce",
        label: "Choice of sauces",
        options: ["Alfredo", "Arrabbiata", "Pesto", "Aglio Olio", "Mamma Rosa"],
      },
      {
        id: "pasta",
        label: "Select your pasta",
        options: ["Penne", "Macroni", "Fettuccini", "Spaghetti"],
      },
    ],
  }),
  item({ category: "Chef's Pasta", name: "Spicy Mac & Cheese", description: "", price: 390, variants: vegChicken(390, 420) }),
  item({ category: "Chef's Pasta", name: "Lamb Bolognese With Spaghetti", description: "Classic lamb bolognese", price: 560 }),
  item({ category: "Chef's Pasta", name: "Smoky Paprika Penne Pasta", description: "Smoky Paprika Penne Pasta with garlic and herbs", price: 420, variants: vegChicken(490, 520) }),

  // Pizzas — puff base & thin-crust card
  item({
    category: "Pizzas",
    name: "Fortfold Cheese Pizza",
    description: "A rich blend of four cheeses",
    price: 590,
    isVeg: true,
  }),
  item({
    category: "Pizzas",
    name: "Creamy Burrata Bliss",
    description: "Creamy burrata with fresh tomato and basil",
    price: 890,
    isVeg: true,
    isHighlighted: true,
  }),
  item({
    category: "Pizzas",
    name: "Tropical Twist Pizza",
    description: "Corn and pineapple for a sweet-savory combo",
    price: 590,
    isVeg: true,
  }),
  item({
    category: "Pizzas",
    name: "Ghee Roast Mushroom Pizza",
    description: "Cheese, ghee roast mushroom, onion, olive oil and coriander",
    price: 620,
    isVeg: true,
  }),
  item({
    category: "Pizzas",
    name: "Green Feast Pizza",
    description: "A garden fresh veggies overload",
    price: 620,
    isVeg: true,
  }),
  item({
    category: "Pizzas",
    name: "Paneer Tikka Pizza",
    description: "Cheese, paneer tikka, onion, tomato, capsicum and mint sauce",
    price: 640,
    isVeg: true,
  }),
  item({
    category: "Pizzas",
    name: "Ghee Roast Chicken Pizza",
    description: "Cheese, ghee roasted chicken, onion, coriander and parmesan",
    price: 680,
  }),
  item({
    category: "Pizzas",
    name: "Peri-Peri Blaze Chicken Pizza",
    description: "Cheese, pulled chicken, bell pepper, onion, olives and peri-peri mayo",
    price: 690,
  }),
  item({
    category: "Pizzas",
    name: "Chipotle Chicken Pizza",
    description: "Cheese, chipotle chicken, sautéed onion, gherkins and parmesan",
    price: 690,
  }),
  item({
    category: "Pizzas",
    name: "Butterlicious Chicken Pizza",
    description: "Creamy butter chicken on a cheesy crust",
    price: 690,
  }),
  item({
    category: "Pizzas",
    name: "Fiery Lamb Blast Pizza",
    description: "A spicy lamb blast packed with spicy flavours",
    price: 720,
  }),

  // Mains
  item({
    category: "Mains",
    name: "Charred Paneer Steak",
    description: "Coconut rice, steamed broccoli, served with Thai red curry",
    price: 520,
    isVeg: true,
  }),
  item({
    category: "Mains",
    name: "Grilled Chicken",
    description: "Boiled broccoli, herb rice, served with creamy mushroom sauce",
    price: 580,
  }),
  item({
    category: "Mains",
    name: "Grill Fish",
    description: "Herb marinated basa fillet with wild herb rice, steamed broccoli and curry Madras sauce",
    price: 620,
  }),
  item({
    category: "Mains",
    name: "Butter Garlic Prawns",
    description: "Juicy butter garlic prawns on fragrant herb rice",
    price: 680,
  }),
  item({
    category: "Mains",
    name: "Pan Fried Salmon",
    description: "Pan fried salmon with saffron jasmine risotto, steamed broccoli and orange beurre blanc",
    price: 980,
  }),

  // Bowls
  item({
    category: "Bowls",
    name: "Thai Curry Green/Red",
    description: "Thai curry with jasmine rice — choose green or red",
    price: 480,
    variants: vegChickenPrawnsFish(480, 510, 540, 540),
    choices: [{ id: "style", label: "Curry", options: ["Green", "Red"] }],
  }),
  item({
    category: "Bowls",
    name: "Bandi Style or Avakaya Oil Fried Rice",
    description: "Hyderabad style street fried rice",
    price: 360,
    variants: vegEggChickenPrawns(380, 400, 420, 480),
  }),
  item({
    category: "Bowls",
    name: "Wild Mushroom & Truffle Fried Rice",
    description: "Wild mushroom, truffle oil, spring onion, carrots and beans, with a tangy side",
    price: 330,
    isVeg: true,
  }),
  item({
    category: "Bowls",
    name: "Noodles",
    description: "Wok-tossed noodles",
    price: 340,
    variants: vegEggChickenPrawns(340, 360, 380, 480),
    choices: [{ id: "style", label: "Style", options: ["Burnt Garlic", "Hongkong", "Schezwan", "Chilli"] }],
  }),
  item({
    category: "Bowls",
    name: "Lunar Tikka Bowl",
    description: "Avocado, homemade salad, corn salsa and Cajun spicy cream sauce",
    price: 520,
    variants: paneerChicken(520, 580),
  }),
  item({
    category: "Bowls",
    name: "Mudha Pappu Avakaya Annam",
    description: "South Indian rice bowl with papad, avakaya and smoked chillies",
    price: 390,
    isVeg: true,
  }),
  item({
    category: "Bowls",
    name: "Sambar Rice",
    description: "South Indian sambar rice",
    price: 280,
    variants: vegChickenKeema(280, 300, 360),
  }),
  item({ category: "Bowls", name: "Curd Rice", description: "Comfort curd rice", price: 360, isVeg: true }),
  item({
    category: "Bowls",
    name: "Emerald Detox Bowl",
    description: "Guacamole, green peas, edamame, pesto parmesan quinoa, cucumber, green apple and pistachios",
    price: 380,
    isVeg: true,
  }),
  item({
    category: "Bowls",
    name: "Ancient Grain Glow Bowl",
    description: "Homemade salad, sabudana, microgreens, pumpkin seeds, roasted pumpkin and pomegranate",
    price: 380,
    isVeg: true,
  }),
  item({
    category: "Bowls",
    name: "Indian Keema Bowl",
    description: "Saffron rice, mutton keema, flavoured gravy, pickled onions and fried cashews",
    price: 460,
  }),
  item({
    category: "Bowls",
    name: "Keema Khichdi",
    description: "Spiced minced meat and rice, served with cucumber raita",
    price: 460,
  }),
  item({
    category: "Bowls",
    name: "Nattu Kodi Pulusu With Coconut Rice",
    description: "Country-chicken pulusu with coconut rice",
    price: 450,
  }),
  item({
    category: "Bowls",
    name: "Kottu Chicken Paratha Bowl",
    description: "Tender chicken with flaky paratha and egg",
    price: 540,
  }),
  item({
    category: "Bowls",
    name: "Natukodi Pulao",
    description: "Rustic country chicken with infused basmati rice",
    price: 490,
  }),
  item({
    category: "Bowls",
    name: "Keema Pulao",
    description: "Juicy keema with fluffy rice",
    price: 480,
  }),
  item({
    category: "Bowls",
    name: "Madras Fish Curry With Steamed Rice",
    description: "Coconut-infused South Indian fish curry with steamed rice",
    price: 490,
  }),
  item({
    category: "Bowls",
    name: "Bellpepper Couscous With Ghee Roasted Lamb",
    description: "Earthy couscous with melt-in-the-mouth ghee roasted lamb",
    price: 490,
  }),
  item({
    category: "Bowls",
    name: "Grilled Shrimp Bowl",
    description: "Avocado, homemade salad, corn salsa and Cajun spicy cream sauce",
    price: 490,
  }),

  // Platters
  // item({
  //   category: "Platters",
  //   name: "Hummus Platter",
  //   description: "Pickled carrot, cucumber, falafel, pita, lavash, classic hummus and carrot-beetroot hummus",
  //   price: 390,
  //   isVeg: true,
  // }),
  // item({
  //   category: "Platters",
  //   name: "Tandoori Quail",
  //   description: "Carrot mash, asparagus, green peas and chilli oil",
  //   price: 360,
  // }),
  // item({
  //   category: "Platters",
  //   name: "Jaituni Chicken Tikka Masala With Indian Bread Basket",
  //   description: "Chicken tikka masala gravy with Indian breads",
  //   price: 490,
  // }),
  // item({
  //   category: "Platters",
  //   name: "Tandoori Whole Bird",
  //   description: "Served with mint sauce and vegetables",
  //   price: 490,
  // }),
  // item({
  //   category: "Platters",
  //   name: "Pathar Ka Gosht",
  //   description: "Minced mini patties, masala fries, spicy pineapple salsa, masala cheese naan and cucumber yogurt",
  //   price: 490,
  // }),
  // item({
  //   category: "Platters",
  //   name: "Chilli Mutton With Kothimira Hummus",
  //   description: "Creamy coriander hummus and tender mutton with pita",
  //   price: 490,
  // }),

  // Curries
  item({ category: "Indian Curries", name: "Paneer Butter Masala", description: "", price: 430, isVeg: true }),
  item({ category: "Indian Curries", name: "Ghee Roasted Kaju Mushroom Curry", description: "", price: 450, isVeg: true }),
  item({ category: "Indian Curries", name: "Dal Tadka", description: "", price: 390, isVeg: true }),
  item({ category: "Indian Curries", name: "Egg Bhurji", description: "", price: 390, isVeg: true }),
  item({ category: "Indian Curries", name: "Chicken Ghee Roasted Curry", description: "", price: 480 }),
  item({ category: "Indian Curries", name: "Homemade Chicken Curry", description: "", price: 480 }),
  item({ category: "Indian Curries", name: "Butter Chicken", description: "", price: 490 }),

  // Breads
  item({ category: "Indian Breads", name: "Pulka", description: "", price: 30, isVeg: true }),
  item({ category: "Indian Breads", name: "Plain Roti", description: "", price: 30, isVeg: true }),
  item({ category: "Indian Breads", name: "Butter Roti", description: "", price: 40, isVeg: true }),
  item({ category: "Indian Breads", name: "Garlic Roti", description: "", price: 40, isVeg: true }),
  item({ category: "Indian Breads", name: "Plain Naan", description: "", price: 60, isVeg: true }),
  item({ category: "Indian Breads", name: "Butter Naan", description: "", price: 80, isVeg: true }),
  item({ category: "Indian Breads", name: "Garlic Naan", description: "", price: 80, isVeg: true }),
  item({ category: "Indian Breads", name: "Cheese Naan", description: "", price: 110, isVeg: true }),
  item({ category: "Indian Breads", name: "Threaded Paratha", description: "", price: 100, isVeg: true }),
  item({ category: "Indian Breads", name: "Butter Chicken Kulcha", description: "", price: 140 }),
  item({ category: "Indian Breads", name: "Keema Kulcha", description: "", price: 140 }),

  // Desserts
  item({
    category: "Desserts",
    name: "Brownie with Ice Cream",
    description: "",
    price: 240,
    isVeg: true,
  }),
  item({
    category: "Desserts",
    name: "New York Cheese Cake",
    description: "",
    price: 240,
    isVeg: true,
  }),
  item({
    category: "Desserts",
    name: "Tiramisu Jar",
    description: "",
    price: 260,
    isVeg: true,
  }),
  item({
    category: "Desserts",
    name: "Taro Tres Leches",
    description: "",
    price: 260,
    isVeg: true,
  }),
  item({
    category: "Desserts",
    name: "Triple Chocolate Mousse",
    description: "",
    price: 260,
    isVeg: true,
  }),
  item({
    category: "Desserts",
    name: "Strawberry Cheesecake",
    description: "",
    price: 260,
    isVeg: true,
    isNew: true,
  }),
  item({
    category: "Desserts",
    name: "Apricot Opera",
    description: "",
    price: 240,
    isVeg: true,
    isNew: true,
  }),
  item({
    category: "Desserts",
    name: "Avocado choco oats and dry dates",
    description: "",
    price: 260,
    isVeg: true,
    isNew: true,
  }),

  item({
    category: "Plated Desserts",
    name: "Strawberry Cheesecake",
    description: "",
    price: 620,
    isVeg: true,
  }),
  item({
    category: "Plated Desserts",
    name: "Hazelnut Rochers",
    description: "",
    price: 620,
    isVeg: true,
  }),

  // Hot coffees
  item({ category: "Hot Coffees", name: "Espresso", description: "Shot of espresso without milk", price: 180, isVeg: true }),
  item({ category: "Hot Coffees", name: "Americano", description: "Espresso, hot water", price: 190, isVeg: true }),
  item({ category: "Hot Coffees", name: "Cappuccino", description: "Milk foam, espresso", price: 240, isVeg: true }),
  item({ category: "Hot Coffees", name: "Vanilla Cappuccino", description: "Milk, espresso, vanilla", price: 270, isVeg: true }),
  item({ category: "Hot Coffees", name: "Hazelnut Cappuccino", description: "Milk, espresso, hazelnut", price: 290, isVeg: true }),
  item({ category: "Hot Coffees", name: "Lunar Black Beauty", description: "Milk, espresso, choco charcoal, honey", price: 290, isVeg: true, isHighlighted: true }),
  item({ category: "Hot Coffees", name: "Classic Latte", description: "Milk, espresso", price: 280, isVeg: true }),
  item({ category: "Hot Coffees", name: "Lunar Sky Latte", description: "Milk, espresso, blue pea", price: 290, isVeg: true, isNew: true }),
  item({ category: "Hot Coffees", name: "Spanish Matcha Latte", description: "Milk, condensed milk, matcha", price: 360, isVeg: true }),
  item({ category: "Hot Coffees", name: "Mocha Latte", description: "Milk, espresso, chocolate", price: 360, isVeg: true }),
  item({ category: "Hot Coffees", name: "Caramel Caffe Mocha", description: "Milk, espresso, caramel", price: 360, isVeg: true }),
  item({ category: "Hot Coffees", name: "Cortado", description: "Milk, strong espresso", price: 300, isVeg: true }),
  item({ category: "Hot Coffees", name: "Macchiato", description: "Milk foam, espresso", price: 220, isVeg: true }),
  item({ category: "Hot Coffees", name: "Classic Hot Chocolate", description: "Pure dark chocolate, milk", price: 360, isVeg: true }),
  item({ category: "Hot Coffees", name: "Nutella Hot Chocolate", description: "Nutella, chocolate, milk", price: 380, isVeg: true }),
  item({ category: "Hot Coffees", name: "Classic Filter Coffee", description: "", price: 180, isVeg: true }),

  // Teas
  item({ category: "Hot Teas", name: "Classic", description: "Black tea with honey", price: 160, isVeg: true }),
  item({ category: "Hot Teas", name: "LMG Tea", description: "Lime, mint, ginger with honey", price: 180, isVeg: true }),
  item({ category: "Hot Teas", name: "Cardamom Tea", description: "Milk tea, elaichi", price: 180, isVeg: true }),
  item({ category: "Hot Teas", name: "Ginger Basil Tea", description: "Milk tea, ginger, basil", price: 180, isVeg: true }),
  item({ category: "Green Teas", name: "Jasmine Tea", description: "Benefit for brain and heart", price: 280, isVeg: true }),
  item({ category: "Green Teas", name: "Chamomile Tea", description: "Perfect for relaxation", price: 280, isVeg: true }),
  item({ category: "Green Teas", name: "Butterfly Pea", description: "Antioxidant, anti-inflammatory", price: 280, isVeg: true }),
  item({ category: "Green Teas", name: "Hibiscus", description: "Hibiscus fights bacteria", price: 280, isVeg: true }),
  item({ category: "Green Teas", name: "Green Tea Detox", description: "Refreshing antioxidant-rich tea", price: 280, isVeg: true }),

  // Cold drinks
  item({ category: "Frappe Icecream Blended", name: "Peanut Butter", description: "Milk, coffee, peanut", price: 340, isVeg: true }),
  item({ category: "Frappe Icecream Blended", name: "Irish Cream", description: "Milk, coffee, Irish", price: 340, isVeg: true }),
  item({ category: "Frappe Icecream Blended", name: "Affogato", description: "Vanilla ice cream, espresso", price: 210, isVeg: true }),
  item({ category: "Frappuccino", name: "Frappuccino", description: "Milk, espresso, vanilla ice cream", price: 280, isVeg: true }),
  item({ category: "Frappuccino", name: "Nutella Frappe", description: "Milk, espresso, vanilla, nutella", price: 290, isVeg: true }),
  item({ category: "Frappuccino", name: "Hazelnut Frappe", description: "Hazelnut, milk, espresso, ice cream", price: 340, isVeg: true }),
  item({ category: "Frappuccino", name: "Choco Brownie Frappe", description: "Milk, espresso, choco, brownie, ice cream", price: 340, isVeg: true }),
  item({ category: "Frappuccino", name: "Biscoff Frappe", description: "Biscoff, milk, whip cream", price: 380, isVeg: true, discountPercent: 10 }),
  item({ category: "Ice Lattes", name: "Ice Americano", description: "Long espresso, mint", price: 240, isVeg: true }),
  item({ category: "Ice Lattes", name: "Ice Latte", description: "Milk, ice, espresso", price: 260, isVeg: true }),
  item({ category: "Ice Lattes", name: "Tiramisu", description: "Milk, espresso, cream, tiramisu", price: 280, isVeg: true }),
  item({ category: "Ice Lattes", name: "Choco Mocha", description: "Milk, espresso, chocolate", price: 280, isVeg: true }),
  item({ category: "Ice Lattes", name: "Classic Matcha", description: "Matcha & milk", price: 290, isVeg: true }),
  item({ category: "Ice Lattes", name: "Vietnamese", description: "Condensed milk, espresso, almond milk", price: 290, isVeg: true }),
  item({ category: "Ice Tea", name: "Lemon Mint", description: "Lime, ice tea, mint", price: 240, isVeg: true }),
  item({ category: "Ice Tea", name: "Hibiscus Mint", description: "Hibiscus tea, mint, citrus", price: 260, isVeg: true }),
  item({ category: "Ice Tea", name: "Peach Ice Tea", description: "Peach, tea, citrus", price: 260, isVeg: true }),

  // Shakes & smoothies
  item({ category: "Milkshakes", name: "Strawberry Choco", description: "Vanilla ice cream, milk, berries, chocolate", price: 320, isVeg: true }),
  item({ category: "Milkshakes", name: "Crunchy Peanut Banana", description: "Milk, ice cream, banana, peanut", price: 320, isVeg: true }),
  item({ category: "Milkshakes", name: "Mango Milk Shake", description: "Milk, ice cream, mango, mint", price: 320, isVeg: true }),
  item({ category: "Milkshakes", name: "Custard Apple Milk Shake", description: "Custard apple, milk", price: 320, isVeg: true }),
  item({ category: "Milkshakes", name: "Brownie Milk Shake", description: "Brownie, milk", price: 320, isVeg: true }),
  item({ category: "Milkshakes", name: "Blended Oreo", description: "Milk, ice cream, chocolate, oreo", price: 290, isVeg: true }),
  item({ category: "Milkshakes", name: "L'mores Berries", description: "Milk, ice cream, cookie, berries", price: 320, isVeg: true }),
  item({ category: "Milkshakes", name: "Cheese Cake", description: "Milk, ice cream, cheesecake", price: 340, isVeg: true }),
  item({ category: "Smoothies", name: "Green Galaxy Smoothie", description: "Avocado, spinach, banana, almond milk", price: 590, isVeg: true, isHighlighted: true }),
  item({ category: "Smoothies", name: "Tropical Sunrise Smoothie", description: "Mango, pineapple, banana, coconut milk", price: 590, isVeg: true }),
  item({ category: "Smoothies", name: "Moonberry Bliss Smoothie", description: "Strawberry, blueberry, banana, greek yogurt", price: 590, isVeg: true }),

  // Mocktails
  item({ category: "Mocktails", name: "Lunarose Lychee Punch", description: "Lychee, elderflower, citrus, strawberry, orange, sparkling", price: 300, isVeg: true }),
  item({ category: "Mocktails", name: "Chilly Pink Guava Mocktail", description: "Pink guava, citrus, sparkling water, green chilly", price: 290, isVeg: true }),
  item({ category: "Mocktails", name: "Pina Colada", description: "Coconut cream, pineapple, berry, ice cream, blue curacao", price: 280, isVeg: true }),
  item({ category: "Mocktails", name: "Walking On The Moon", description: "Cranberry, grape, citrus, lychee, red apple, sparkling", price: 290, isVeg: true, isHighlighted: true }),
  item({ category: "Mocktails", name: "Refresh Coffee", description: "Cranberry, chili coffee, citrus, sparkling water", price: 290, isVeg: true }),
  item({ category: "Mojitos", name: "Classic Mojito", description: "Lime, mint, sparkling water", price: 240, isVeg: true }),
  item({ category: "Mojitos", name: "Blue Berry Mojito", description: "Blue berry, lime, mint, sparkling", price: 260, isVeg: true }),
  item({ category: "Mojitos", name: "Blackcurrant Mojito", description: "Blackcurrant, mint, lime, sparkling", price: 260, isVeg: true }),
  item({ category: "Mojitos", name: "Lavender Mojito", description: "Lavender peach, mint, lime, sparkling", price: 260, isVeg: true }),
  item({ category: "Mojitos", name: "Pink Guava Mojito", description: "Pink guava, lime, mint, sparkling", price: 260, isVeg: true }),
  item({ category: "Mojitos", name: "Blue Lagoon", description: "Lemon, mint, blue curacao, sparkling", price: 290, isVeg: true }),
  item({ category: "Fresh Lime Soda", name: "Fresh Lime Sweet", description: "", price: 190, isVeg: true }),
  item({ category: "Fresh Lime Soda", name: "Fresh Lime Salt", description: "", price: 190, isVeg: true }),
  item({ category: "Fresh Lime Soda", name: "Fresh Lime Sweet And Salt", description: "", price: 190, isVeg: true }),
  item({ category: "Fresh Juices", name: "Watermelon", description: "", price: 160, isVeg: true }),
  item({ category: "Fresh Juices", name: "Pineapple", description: "", price: 180, isVeg: true }),
  item({ category: "Fresh Juices", name: "Orange", description: "", price: 250, isVeg: true }),
  item({ category: "Cold Brews", name: "Passion Fruit Cold Brew", description: "Fermented coffee", price: 290, isVeg: true }),
  item({ category: "Cold Brews", name: "Milk Caramel Cold Brew", description: "Fermented coffee", price: 290, isVeg: true }),
  item({ category: "Cold Brews", name: "Classic Cold Brew", description: "Fermented coffee", price: 260, isVeg: true }),
  item({ category: "Bubble Tea", name: "Nati Taro", description: "Milk, cream, taro, pops", price: 310, isVeg: true, isNew: true }),
  item({ category: "Bubble Tea", name: "Green Melon", description: "Pops, cream, milk, tea, green melon", price: 310, isVeg: true, isNew: true }),
];
