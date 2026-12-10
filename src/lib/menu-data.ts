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
  // Breakfast — Lunar May menu
  item({ category: "Breakfast Omelettes", name: "Plain Omelette", description: OMELETTE, price: 280, isVeg: true }),
  item({ category: "Breakfast Omelettes", name: "Masala Omelette", description: OMELETTE, price: 280, isVeg: true }),
  item({ category: "Breakfast Omelettes", name: "Cheese Omelette", description: OMELETTE, price: 290, isVeg: true }),
  item({ category: "Breakfast Omelettes", name: "Spinach & Mushroom Feta", description: OMELETTE, price: 290, isVeg: true, isHighlighted: true }),
  item({ category: "Breakfast Omelettes", name: "Fried Egg", description: OMELETTE, price: 265, isVeg: true }),
  item({ category: "Breakfast Omelettes", name: "Sunny Side", description: OMELETTE, price: 260, isVeg: true }),
  item({ category: "Breakfast Omelettes", name: "Poached", description: OMELETTE, price: 260, isVeg: true }),
  item({ category: "Breakfast Omelettes", name: "Boiled", description: OMELETTE, price: 260, isVeg: true }),
  item({ category: "Breakfast Omelettes", name: "Bread Omelette", description: OMELETTE, price: 280, isVeg: true }),
  item({ category: "Breakfast Omelettes", name: "Scrambled", description: OMELETTE, price: 280, isVeg: true }),

  item({
    category: "Breakfast Platters",
    name: "English Breakfast",
    description: "Choice of eggs, hash brown, chicken sausage, baked beans, sautéed mushroom, chicken bacon, grilled tomato, toast and parsley butter",
    price: 390,
  }),
  item({
    category: "Breakfast Platters",
    name: "Fruit Bowl",
    description: "Loaded with seasonal fruit",
    price: 280,
    isVeg: true,
  }),

  // Soups
  item({
    category: "Soups",
    name: "Pumpkin Carrot Soup With Coconut Milk Panna Cotta",
    description: "Silky pumpkin and carrot with warm spices, paired with a coconut milk panna cotta",
    price: 290,
    isVeg: true,
  }),
  item({
    category: "Soups",
    name: "Wild Hungarian Mushroom Soup",
    description: "Rich, earthy soup of wild mushroom, sweet paprika and a touch of sour cream",
    price: 340,
    isVeg: true,
  }),
  item({
    category: "Soups",
    name: "Veg Clear Soup",
    description: "Delicately seasoned and served warm",
    price: 220,
    isVeg: true,
  }),
  item({
    category: "Soups",
    name: "Manchow Soup",
    description: "Spicy Indo-Chinese soup with chopped vegetables, soya sauce and aromatic spices",
    price: 360,
    variants: vegChicken(360, 380),
  }),
  item({
    category: "Soups",
    name: "Broccoli Asparagus Soup",
    description: "Creamy broccoli and asparagus simmered with herbs",
    price: 290,
    isVeg: true,
  }),
  item({
    category: "Soups",
    name: "Peruvian Chicken Soup",
    description: "Hearty chicken, potatoes and vegetables in a cilantro broth",
    price: 360,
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
    name: "Beet Tartare With Avocado",
    description: "Layered with creamy avocado, finished with light herbs",
    price: 290,
    isVeg: true,
  }),
  item({
    category: "Salads",
    name: "Watermelon Feta With Smoky Peas Puree",
    description: "A balance of sweet, salty and smoky flavours",
    price: 290,
    isVeg: true,
  }),

  // Appetizers
  item({ category: "Appetizers", name: "Classic Fries", description: "Crispy golden fries", price: 360, isVeg: true }),
  item({ category: "Appetizers", name: "Peri-Peri Fries", description: "Fries with peri-peri seasoning", price: 320, isVeg: true }),
  item({ category: "Appetizers", name: "Cheese Loaded Fries", description: "Fries topped with cheese", price: 370, isVeg: true }),
  item({ category: "Appetizers", name: "Temupura Broccoli Fries", description: "Fries with temupura and broccoli", price: 390, isVeg: true }),
  item({ category: "Appetizers", name: "Cajun Spicy Potato Wedges", description: "Cajun spiced wedges", price: 380, isVeg: true }),
  item({ category: "Appetizers", name: "Plain Garlic Bread", description: "Toasted garlic bread", price: 340, isVeg: true }),
  item({ category: "Appetizers", name: "Cheese Chilli Garlic Bread", description: "Garlic bread with cheese and chilli", price: 360, isVeg: true }),
  item({ category: "Appetizers", name: "Peri-Peri Onion Rings", description: "Crispy onion rings", price: 380, isVeg: true }),
  item({ category: "Appetizers", name: "Paneer Popcorn", description: "Crispy paneer bites", price: 390, isVeg: true }),

  item({ category: "Appetizers", name: "Chicken Popcorn", description: "Crispy chicken bites", price: 410 }),
  item({ category: "Appetizers", name: "Barbeque Chicken Wings", description: "Crispy Barbeque chicken wings", price: 490 }),
  item({ category: "Appetizers", name: "Chicken Wings With Peri-Peri Dust", description: "Wings finished with peri-peri dust", price: 490 }),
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
    name: "Crispy Gooey Cheese Balls",
    description: "A crunchy coating with a rich, cheesy centre",
    price: 320,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Zucchini Roll With Sundried Tomato Ricotta",
    description: "Herb ricotta with sundried tomato",
    price: 320,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Schezwan Paneer",
    description: "Crispy paneer tossed in fiery Schezwan sauce with peppers and onions",
    price: 320,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Chilli Paneer",
    description: "Crispy paneer cubes in a spicy, tangy sauce with onions, bell peppers and garlic",
    price: 490,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Methi Paneer Pav",
    description: "Street-style paneer pav with a fresh herby twist",
    price: 290,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Honey Chilli Lotus Stem",
    description: "Crunchy lotus stem with a sweet chilli zing",
    price: 490,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Pepper Mushroom",
    description: "Warm, spicy mushrooms with a rich umami kick",
    price: 490,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Bhutte Ki Kabab",
    description: "Juicy spiced corn sheek kebab with corn parmesan mousse",
    price: 320,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Hara Bhara Kabab",
    description: "Crispy outside, soft inside, served with mint chutney",
    price: 320,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Hariyali Paneer Tikka",
    description: "Aromatic North Indian paneer tikka",
    price: 320,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Malai Cheese Broccoli",
    description: "Indulgent starter with a subtle smoky flavour",
    price: 460,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Crispy Corn",
    description: "Crunchy, flavourful corn",
    price: 390,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Gunpowder Beetroot Croquettes",
    description: "Crispy beetroot bites dusted with South Indian gunpowder masala",
    price: 280,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Veg Manchuria",
    description: "A bold, savoury Indo-Chinese starter",
    price: 190,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Tandoori Paneer & Asparagus Rolls",
    description: "Paneer in spicy yogurt masala, smoked and charred, served with asparagus",
    price: 350,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Broccoli Pistachio Sheek Kebab",
    description: "Spiced broccoli and pistachio kebab",
    price: 350,
    isVeg: true,
  }),
  item({
    category: "Veg Starters",
    name: "Charred Peri-Peri Pineapple",
    description: "Glazed with tangy, spicy peri-peri sauce",
    price: 290,
    isVeg: true,
  }),

  // Non-veg starters
  item({
    category: "Non-Veg Starters",
    name: "Chicken Cheesy Tikka With Mint & Mayo",
    description: "Indian spices with a cheesy, savoury finish",
    price: 360,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Bhatti Ka Murgh Tikka",
    description: "Robust, earthy tikka with a fiery punch",
    price: 360,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Chicken Tikka With Avocado Mint Chutney",
    description: "Smoky, tangy tikka with creamy avocado mint chutney",
    price: 380,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Chipotle Chicken Tikka",
    description: "A fusion twist on the traditional favourite",
    price: 560,
    isHighlighted: true,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Curry Leaf Chicken Tikka",
    description: "Chicken tikka with aromatic curry leaves, charred until smoky",
    price: 560,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Chicken Manchuria",
    description: "A bold, savoury Indo-Chinese starter",
    price: 240,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Schezwan Chicken",
    description: "Chicken strips in a fiery Schezwan sauce with garlic and chilli",
    price: 240,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Chilli Chicken",
    description: "Classic Indo-Chinese chilli chicken, wok-tossed",
    price: 240,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Chicken 65",
    description: "Fiery, crispy chicken with a bold aroma",
    price: 240,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Shawarma Chicken Quesadilla",
    description: "Middle Eastern and Mexican flavours in one bite",
    price: 530,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Lamb Kofta With Mint Yogurt & Mini Pita",
    description: "Lamb koftas with mint yogurt and soft mini pitas",
    price: 470,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Hariyali Lamb Keema Pav",
    description: "Lamb keema pav with a burst of herbal freshness",
    price: 390,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Pulled Lamb Pulka Tacos",
    description: "Bold spices and fresh toppings in a pulka taco",
    price: 290,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Kung Pao Fried Fish",
    description: "Peanuts, chillies and aromatic spices",
    price: 580,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Nashville Hot Fish & Chips",
    description: "Served hot with tartar sauce",
    price: 390,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Coriander Chilli Marinated Tawa Fish",
    description: "Fresh, flavourful tawa fish with a hint of tropical spice",
    price: 390,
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
    name: "Tandoori Prawns",
    description: "Spicy marinated tiger prawns with mint chutney and lacha salad",
    price: 590,
  }),
  item({
    category: "Non-Veg Starters",
    name: "Lamb Sheek Kebab",
    description: "Juicy kebab with a melt-in-the-mouth texture, served with mint chutney",
    price: 520,
  }),

  // Burgers
  item({
    category: "Burgers",
    name: "Beetroot Quinoa Burger With Avocado",
    description: "Lettuce, caramelized onions, avocado, beetroot quinoa patty and cheese",
    price: 280,
    isVeg: true,
  }),
  item({
    category: "Burgers",
    name: "Peri-Peri Pineapple Parmesano",
    description: "Lettuce, peri-peri pineapple, parmesan, tomato and cheese",
    price: 280,
    isVeg: true,
  }),
  item({
    category: "Burgers",
    name: "Crispy Zinger Chicken",
    description: "Lettuce, crispy chicken, onion, tomato and cheese",
    price: 320,
  }),
  item({
    category: "Burgers",
    name: "Classic Chicken Cheese Patty",
    description: "Lettuce, chicken patty, mayo, cucumber and cheese",
    price: 480,
  }),
  item({
    category: "Burgers",
    name: "Lamb Keema",
    description: "Lettuce, lamb keema, brown onions, homemade salsa and cheese",
    price: 360,
  }),

  // Sandwiches
  item({
    category: "Sandwiches",
    name: "Jalapeno Grilled Cheese",
    description: "Lettuce, jalapeno, cheddar and mozzarella",
    price: 240,
    isVeg: true,
    choices: BREAD,
  }),
  item({
    category: "Sandwiches",
    name: "Grilled Cottage Cheese",
    description: "Lettuce, grilled cottage cheese, pickled cucumber and cheese",
    price: 290,
    isVeg: true,
    choices: BREAD,
  }),
  item({
    category: "Sandwiches",
    name: "Chipotle Chicken",
    description: "Lettuce, chipotle marinated chicken, tomato, onion and cheese",
    price: 410,
    choices: BREAD,
  }),
  item({
    category: "Sandwiches",
    name: "Avakaya Chicken Tikka",
    description: "Lettuce, avakaya chicken tikka, lacha onion and cheese",
    price: 310,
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
  item({
    category: "Panini",
    name: "Egg White Mozzarella With Pesto",
    description: "Chilli egg-white omelette, pesto and mozzarella",
    price: 290,
    isVeg: true,
  }),
  item({
    category: "Panini",
    name: "Lamb Sheek",
    description: "Lettuce, mint mayo, charred lamb sheek and cheddar",
    price: 370,
  }),

  // Croissants
  item({ category: "Croissants", name: "Capers Onion Tomato Pesto", description: "Capers, onion, tomato and pesto", price: 220, isVeg: true }),
  item({ category: "Croissants", name: "Chilli Egg Spicy Onion", description: "Chilli egg and spicy onion", price: 220, isVeg: true }),
  item({ category: "Croissants", name: "Butter Chicken", description: "Butter chicken croissant", price: 260 }),

  // Pastas — one plate: pick a sauce, pick a shape, then veg / chicken / prawns
  item({
    category: "Pastas",
    name: "Pasta",
    description:
      "Choice of sauce: Alfredo, Arrabbiata, Pesto, Aglio Olio or Mamma Rosa. Pasta: Penne, Macroni, Fettuccini or Spaghetti.",
    price: 390,
    variants: vegChickenPrawns(390, 420, 420),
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

  // Pizzas
  item({
    category: "Pizzas",
    name: "Classic Margherita",
    description: "Cheese, cherry tomato, basil and parmesan",
    price: 380,
    isVeg: true,
  }),
  item({
    category: "Pizzas",
    name: "Ghee Roast Mushroom",
    description: "Cheese, ghee roast mushroom, onion, olive oil and coriander",
    price: 620,
    isVeg: true,
  }),
  item({
    category: "Pizzas",
    name: "Veg Delight",
    description: "Cheese, zucchini, bell pepper, broccoli, onion and parmesan",
    price: 390,
    isVeg: true,
  }),
  item({
    category: "Pizzas",
    name: "Mushroom Fungi",
    description: "Cheese, sautéed mushroom, truffle oil and parmesan",
    price: 410,
    isVeg: true,
  }),
  item({
    category: "Pizzas",
    name: "Paneer Tikka",
    description: "Cheese, paneer tikka, onion, tomato, capsicum and mint sauce",
    price: 640,
    isVeg: true,
  }),
  item({
    category: "Pizzas",
    name: "Caramelized Onion With Burrata",
    description: "Cheese, caramelized onions, burrata and lettuce",
    price: 460,
    isVeg: true,
    isHighlighted: true,
  }),
  item({
    category: "Pizzas",
    name: "Ghee Roast Chicken",
    description: "Cheese, ghee roasted chicken, onion, coriander and parmesan",
    price: 680,
  }),
  item({
    category: "Pizzas",
    name: "Pulled Peri-Peri Chicken",
    description: "Cheese, pulled chicken, bell pepper, onion, olives and peri-peri mayo",
    price: 690,
  }),
  item({
    category: "Pizzas",
    name: "Chipotle Chicken",
    description: "Cheese, chipotle chicken, sautéed onion, gherkins and parmesan",
    price: 690,
  }),
  item({
    category: "Pizzas",
    name: "Jamaican Jerk Chicken With Pineapple",
    description: "Cheese, Jamaican jerk chicken, pineapple and parmesan",
    price: 480,
  }),
  item({
    category: "Pizzas",
    name: "Chicken Pepperoni",
    description: "Cheese, chicken pepperoni and parmesan",
    price: 720,
  }),
  item({
    category: "Pizzas",
    name: "Chilli Lamb",
    description: "Cheese, lamb, charred chilli, onion and parmesan",
    price: 720,
  }),

  // Mains
  item({
    category: "Mains",
    name: "Chermoula Paneer Steak",
    description: "Grilled vegetables, coconut jasmine rice and Thai red curry",
    price: 590,
    isVeg: true,
  }),
  item({
    category: "Mains",
    name: "Grilled Chicken",
    description: "Garlic purple mash, roasted baby carrot and avocado cilantro lime sauce",
    price: 620,
  }),
  item({
    category: "Mains",
    name: "Tandoori Chicken Leg",
    description: "Served with herb rice, pulka and grandma salsa",
    price: 420,
  }),
  item({
    category: "Mains",
    name: "Spicy Basa Fillet",
    description: "Spicy marinated basa with wild herb rice, steamed broccoli and Madras sauce",
    price: 580,
  }),
  item({
    category: "Mains",
    name: "Pan Fried Salmon",
    description: "Pan-fried salmon with saffron jasmine rice risotto",
    price: 740,
  }),
  item({
    category: "Mains",
    name: "Butter Garlic Prawns",
    description: "Finished with lemon and parsley rice",
    price: 680,
  }),
  item({
    category: "Mains",
    name: "Stuffed Seafood Bread Bowl",
    description: "A crusty bread bowl of seafood in a rich creamy sauce",
    price: 440,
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
    name: "Bandi Style Fried Rice",
    description: "Hyderabad style street fried rice",
    price: 360,
    variants: vegEggChickenPrawns(360, 380, 400, 480),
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
  item({
    category: "Platters",
    name: "Hummus Platter",
    description: "Pickled carrot, cucumber, falafel, pita, lavash, classic hummus and carrot-beetroot hummus",
    price: 390,
    isVeg: true,
  }),
  item({
    category: "Platters",
    name: "Tandoori Quail",
    description: "Carrot mash, asparagus, green peas and chilli oil",
    price: 360,
  }),
  item({
    category: "Platters",
    name: "Jaituni Chicken Tikka Masala With Indian Bread Basket",
    description: "Chicken tikka masala gravy with Indian breads",
    price: 490,
  }),
  item({
    category: "Platters",
    name: "Tandoori Whole Bird",
    description: "Served with mint sauce and vegetables",
    price: 490,
  }),
  item({
    category: "Platters",
    name: "Pathar Ka Gosht",
    description: "Minced mini patties, masala fries, spicy pineapple salsa, masala cheese naan and cucumber yogurt",
    price: 490,
  }),
  item({
    category: "Platters",
    name: "Chilli Mutton With Kothimira Hummus",
    description: "Creamy coriander hummus and tender mutton with pita",
    price: 490,
  }),

  // Curries
  item({ category: "Indian Curries", name: "Paneer Butter Masala", description: "", price: 480, isVeg: true }),
  item({ category: "Indian Curries", name: "Veg Kadai Masala", description: "", price: 280, isVeg: true }),
  item({ category: "Indian Curries", name: "Methi Paneer", description: "", price: 430, isVeg: true }),
  item({ category: "Indian Curries", name: "Ghee Roasted Kaju Mushroom Curry", description: "", price: 450, isVeg: true }),
  item({ category: "Indian Curries", name: "Palak Paneer", description: "", price: 430, isVeg: true }),
  item({ category: "Indian Curries", name: "Dal Tadka", description: "", price: 390, isVeg: true }),
  item({ category: "Indian Curries", name: "Egg Bhurji", description: "", price: 390, isVeg: true }),
  item({ category: "Indian Curries", name: "Chicken Ghee Roasted Curry", description: "", price: 480 }),
  item({ category: "Indian Curries", name: "Chicken Tikka Masala", description: "", price: 480 }),
  item({ category: "Indian Curries", name: "Natukodi Kura", description: "", price: 480 }),
  item({ category: "Indian Curries", name: "Butter Chicken", description: "", price: 490 }),
  item({ category: "Indian Curries", name: "Mutton Rogan Josh", description: "", price: 490 }),
  item({ category: "Indian Curries", name: "Keema Masala", description: "", price: 490 }),
  item({ category: "Indian Curries", name: "Fish Curry", description: "", price: 580 }),
  item({ category: "Indian Curries", name: "Prawns Curry", description: "", price: 590 }),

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
  item({ category: "Indian Breads", name: "Wild Mushroom Kulcha", description: "", price: 110, isVeg: true }),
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
    price: 290,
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
    name: "Coconut Tres Leches",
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
    name: "Mango Cream Brulee",
    description: "",
    price: 220,
    isVeg: true,
    isNew: true,
  }),

  // Hot coffees
  item({ category: "Hot Coffees", name: "Espresso", description: "Shot of espresso without milk", price: 180, isVeg: true }),
  item({ category: "Hot Coffees", name: "Americano", description: "Espresso, hot water", price: 190, isVeg: true }),
  item({ category: "Hot Coffees", name: "Cappuccino", description: "Milk foam, espresso", price: 260, isVeg: true }),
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
  item({ category: "Hot Coffees", name: "Classic Hot Chocolate", description: "Pure dark chocolate, milk", price: 320, isVeg: true }),
  item({ category: "Hot Coffees", name: "Nutella Hot Chocolate", description: "Nutella, chocolate, milk", price: 350, isVeg: true }),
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
  item({ category: "Frappuccino", name: "Hazelnut Frappe", description: "Hazelnut, milk, espresso, ice cream", price: 320, isVeg: true }),
  item({ category: "Frappuccino", name: "Choco Brownie Frappe", description: "Milk, espresso, choco, brownie, ice cream", price: 320, isVeg: true }),
  item({ category: "Frappuccino", name: "Biscoff Frappe", description: "Biscoff, milk, whip cream", price: 380, isVeg: true, discountPercent: 10 }),
  item({ category: "Ice Lattes", name: "Ice Americano", description: "Long espresso, mint", price: 240, isVeg: true }),
  item({ category: "Ice Lattes", name: "Ice Latte", description: "Milk, ice, espresso", price: 280, isVeg: true }),
  item({ category: "Ice Lattes", name: "Tiramisu", description: "Milk, espresso, cream, tiramisu", price: 280, isVeg: true }),
  item({ category: "Ice Lattes", name: "Choco Mocha", description: "Milk, espresso, chocolate", price: 280, isVeg: true }),
  item({ category: "Ice Lattes", name: "Classic Matcha", description: "Matcha & milk", price: 290, isVeg: true }),
  item({ category: "Ice Lattes", name: "Vietnamese", description: "Condensed milk, espresso, almond milk", price: 290, isVeg: true }),
  item({ category: "Ice Tea", name: "Limon Mint", description: "Lime, ice tea, mint", price: 290, isVeg: true }),
  item({ category: "Ice Tea", name: "Hibiscus Mint", description: "Hibiscus tea, mint, citrus", price: 260, isVeg: true }),
  item({ category: "Ice Tea", name: "Peach Ice Tea", description: "Peach, tea, citrus", price: 260, isVeg: true }),

  // Shakes & smoothies
  item({ category: "Milkshakes", name: "Strawberry Choco", description: "Vanilla ice cream, milk, berries, chocolate", price: 290, isVeg: true }),
  item({ category: "Milkshakes", name: "Crunchy Peanut Banana", description: "Milk, ice cream, banana, peanut", price: 290, isVeg: true }),
  item({ category: "Milkshakes", name: "Mango Milk Shake", description: "Milk, ice cream, mango, mint", price: 310, isVeg: true }),
  item({ category: "Milkshakes", name: "Custard Apple Milk Shake", description: "Custard apple, milk", price: 320, isVeg: true }),
  item({ category: "Milkshakes", name: "Brownie Milk Shake", description: "Brownie, milk", price: 320, isVeg: true }),
  item({ category: "Milkshakes", name: "Blended Oreo", description: "Milk, ice cream, chocolate, oreo", price: 290, isVeg: true }),
  item({ category: "Milkshakes", name: "L'mores Berries", description: "Milk, ice cream, cookie, berries", price: 320, isVeg: true }),
  item({ category: "Milkshakes", name: "Cheese Cake", description: "Milk, ice cream, cheesecake", price: 340, isVeg: true }),
  item({ category: "Smoothies", name: "Green Galaxy Smoothie", description: "Avocado, spinach, banana, almond milk", price: 590, isVeg: true, isHighlighted: true }),
  item({ category: "Smoothies", name: "Tropical Sunrise Smoothie", description: "Mango, pineapple, banana, coconut milk", price: 590, isVeg: true }),
  item({ category: "Smoothies", name: "Moonberry Bliss Smoothie", description: "Strawberry, blueberry, banana, greek yogurt", price: 490, isVeg: true }),

  // Mocktails
  item({ category: "Mocktails", name: "Lunarose Lychee Punch", description: "Lychee, elderflower, citrus, strawberry, orange, sparkling", price: 300, isVeg: true }),
  item({ category: "Mocktails", name: "Chilly Pink Guava Mocktail", description: "Pink guava, citrus, sparkling water, green chilly", price: 290, isVeg: true }),
  item({ category: "Mocktails", name: "Pina Colada", description: "Coconut cream, pineapple, berry, ice cream, blue curacao", price: 280, isVeg: true }),
  item({ category: "Mocktails", name: "Walking On The Moon", description: "Cranberry, grape, citrus, lychee, red apple, sparkling", price: 290, isVeg: true, isHighlighted: true }),
  item({ category: "Mocktails", name: "Refresh Coffee", description: "Cranberry, chili coffee, citrus, sparkling water", price: 290, isVeg: true }),
  item({ category: "Mojitos", name: "Classic Mojito", description: "Lime, mint, sparkling water", price: 240, isVeg: true }),
  item({ category: "Mojitos", name: "Blue Berry Mojito", description: "Blue berry, lime, mint, sparkling", price: 280, isVeg: true }),
  item({ category: "Mojitos", name: "Blackcurrant Mojito", description: "Blackcurrant, mint, lime, sparkling", price: 260, isVeg: true }),
  item({ category: "Mojitos", name: "Lavender Mojito", description: "Lavender peach, mint, lime, sparkling", price: 280, isVeg: true }),
  item({ category: "Mojitos", name: "Pink Guava Mojito", description: "Pink guava, lime, mint, sparkling", price: 280, isVeg: true }),
  item({ category: "Mojitos", name: "Blue Lagoon", description: "Lemon, mint, blue curacao, sparkling", price: 290, isVeg: true }),
  item({ category: "Fresh Lime Soda", name: "Fresh Lime Sweet", description: "", price: 190, isVeg: true }),
  item({ category: "Fresh Lime Soda", name: "Fresh Lime Salt", description: "", price: 190, isVeg: true }),
  item({ category: "Fresh Lime Soda", name: "Fresh Lime Sweet And Salt", description: "", price: 190, isVeg: true }),
  item({ category: "Fresh Juices", name: "Watermelon", description: "", price: 220, isVeg: true }),
  item({ category: "Fresh Juices", name: "Pineapple", description: "", price: 240, isVeg: true }),
  item({ category: "Fresh Juices", name: "Orange", description: "", price: 280, isVeg: true }),
  item({ category: "Cold Brews", name: "Passion Fruit Cold Brew", description: "Fermented coffee", price: 270, isVeg: true }),
  item({ category: "Cold Brews", name: "Milk Caramel Cold Brew", description: "Fermented coffee", price: 290, isVeg: true }),
  item({ category: "Cold Brews", name: "Classic Cold Brew", description: "Fermented coffee", price: 260, isVeg: true }),
  item({ category: "Bubble Tea", name: "Nati Taro", description: "Milk, cream, taro, pops", price: 340, isVeg: true, isNew: true }),
  item({ category: "Bubble Tea", name: "Green Melon", description: "Pops, cream, milk, tea, green melon", price: 340, isVeg: true, isNew: true }),
  item({ category: "Extras", name: "Water Bottle", description: "Packaged drinking water", price: 20, isVeg: true }),
];
