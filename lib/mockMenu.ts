import { MenuResponse } from "./types";

export const mockMenu: MenuResponse = {
  categories: [
    {
      id: "drinks",
      name: "Drinks",
      items: [
        {
          id: "coffee-latte",
          name: "Iced Coffee Latte",
          description: "Chilled espresso with milk and a hint of vanilla syrup.",
          price: 580,
          image: "/images/menu/drink.svg",
          options: [
            {
              id: "size",
              name: "Size",
              type: "radio",
              required: true,
              values: [
                { id: "size-s", label: "Small", priceModifier: 0 },
                { id: "size-m", label: "Medium (+¥50)", priceModifier: 50 },
                { id: "size-l", label: "Large (+¥100)", priceModifier: 100 },
              ],
            },
            {
              id: "milk",
              name: "Milk",
              type: "radio",
              values: [
                { id: "milk-regular", label: "Regular", priceModifier: 0 },
                { id: "milk-oat", label: "Oat Milk (+¥80)", priceModifier: 80 },
                { id: "milk-soy", label: "Soy Milk (+¥60)", priceModifier: 60 },
              ],
            },
          ],
        },
        {
          id: "matcha-soda",
          name: "Matcha Soda",
          description: "Sparkling water infused with ceremonial-grade matcha.",
          price: 520,
          image: "/images/menu/drink.svg",
          options: [
            {
              id: "sweetness",
              name: "Sweetness",
              type: "radio",
              values: [
                { id: "sweetness-0", label: "Zero" },
                { id: "sweetness-50", label: "50%" },
                { id: "sweetness-100", label: "100%" },
              ],
            },
          ],
        },
        {
          id: "sparkling-lemonade",
          name: "Sparkling Lemonade",
          description: "Fresh lemonade shaken with mint and sparkling water.",
          price: 480,
          image: "/images/menu/drink.svg",
          options: [
            {
              id: "topping",
              name: "Topping",
              type: "checkbox",
              values: [
                { id: "topping-chia", label: "Chia Seeds (+¥50)", priceModifier: 50 },
                { id: "topping-basil", label: "Basil Seeds (+¥80)", priceModifier: 80 },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "foods",
      name: "Foods",
      items: [
        {
          id: "avocado-toast",
          name: "Avocado Toast",
          description: "Sourdough toast with smashed avocado and cherry tomatoes.",
          price: 750,
          image: "/images/menu/food.svg",
          options: [
            {
              id: "egg",
              name: "Add-ons",
              type: "checkbox",
              values: [
                { id: "egg-poached", label: "Poached Egg (+¥120)", priceModifier: 120 },
                { id: "egg-bacon", label: "Crispy Bacon (+¥150)", priceModifier: 150 },
              ],
            },
          ],
        },
        {
          id: "salmon-bowl",
          name: "Salmon Poke Bowl",
          description: "Marinated salmon over sushi rice with seasonal vegetables.",
          price: 980,
          image: "/images/menu/food.svg",
          options: [
            {
              id: "rice",
              name: "Rice",
              type: "radio",
              values: [
                { id: "rice-white", label: "White Rice" },
                { id: "rice-brown", label: "Brown Rice (+¥80)", priceModifier: 80 },
              ],
            },
            {
              id: "spice",
              name: "Spice Level",
              type: "radio",
              values: [
                { id: "spice-mild", label: "Mild" },
                { id: "spice-medium", label: "Medium" },
                { id: "spice-hot", label: "Hot" },
              ],
            },
          ],
        },
        {
          id: "truffle-fries",
          name: "Truffle Parmesan Fries",
          description: "Crispy fries tossed with truffle oil and parmesan shavings.",
          price: 680,
          image: "/images/menu/food.svg",
          options: [
            {
              id: "sauce",
              name: "Sauce",
              type: "checkbox",
              values: [
                { id: "sauce-garlic", label: "Garlic Aioli (+¥80)", priceModifier: 80 },
                { id: "sauce-chipotle", label: "Chipotle Mayo (+¥50)", priceModifier: 50 },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "desserts",
      name: "Desserts",
      items: [
        {
          id: "yuzu-cheesecake",
          name: "Yuzu Cheesecake",
          description: "Baked cheesecake infused with fresh yuzu citrus.",
          price: 620,
          image: "/images/menu/dessert.svg",
          options: [
            {
              id: "sauce",
              name: "Sauce",
              type: "radio",
              values: [
                { id: "sauce-berry", label: "Berry Compote" },
                { id: "sauce-caramel", label: "Salted Caramel" },
              ],
            },
          ],
        },
        {
          id: "hojicha-parfait",
          name: "Hojicha Parfait",
          description: "Roasted green tea parfait with mochi and azuki beans.",
          price: 680,
          image: "/images/menu/dessert.svg",
          options: [
            {
              id: "topping",
              name: "Extra Topping",
              type: "checkbox",
              values: [
                { id: "topping-mochi", label: "Mochi (+¥70)", priceModifier: 70 },
                { id: "topping-azuki", label: "Azuki Beans (+¥60)", priceModifier: 60 },
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const tableMappings = ["10", "11", "12", "13", "14", "15"];
