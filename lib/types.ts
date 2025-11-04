export type MenuOptionValue = {
  id: string;
  label: string;
  priceModifier?: number;
};

export type MenuOption = {
  id: string;
  name: string;
  type: "radio" | "checkbox" | "select";
  required?: boolean;
  values: MenuOptionValue[];
};

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  options?: MenuOption[];
};

export type MenuCategory = {
  id: string;
  name: string;
  items: MenuItem[];
};

export type MenuResponse = {
  categories: MenuCategory[];
};

export type SelectedOption = {
  optionId: string;
  valueId: string;
  label: string;
  priceModifier?: number;
};

export type CartItem = {
  cartItemId: string;
  id: string;
  name: string;
  basePrice: number;
  quantity: number;
  image?: string;
  description?: string;
  selectedOptions?: SelectedOption[];
};

export type CartState = {
  tableId: string | null;
  items: CartItem[];
};

export type OrderPayload = {
  tableId: string;
  items: Array<
    Pick<CartItem, "id" | "name"> & {
      price: number;
      qty: number;
      options?: SelectedOption[];
    }
  >;
  total: number;
  customer?: {
    name?: string;
    phone?: string;
  };
};

export type OrderStatusResponse = {
  orderId: string;
  status: "pending" | "accepted" | "preparing" | "ready" | "served" | "completed";
  estimatedMinutes?: number;
};
