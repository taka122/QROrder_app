"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";
import { CartItem, CartState, SelectedOption } from "@/lib/types";

type AddItemInput = Omit<CartItem, "cartItemId" | "quantity"> & {
  quantity?: number;
};

type CartAction =
  | { type: "HYDRATE"; payload: CartState }
  | {
      type: "SET_TABLE_ID";
      payload: { tableId: string | null; clearOnChange?: boolean };
    }
  | { type: "ADD_ITEM"; payload: AddItemInput }
  | { type: "UPDATE_QUANTITY"; payload: { cartItemId: string; quantity: number } }
  | { type: "REMOVE_ITEM"; payload: { cartItemId: string } }
  | { type: "CLEAR_CART" };

const CART_STORAGE_KEY = "qr-order-cart";

const initialState: CartState = {
  tableId: null,
  items: [],
};

const generateId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

const optionKey = (options?: SelectedOption[]) =>
  options
    ?.map((option) => `${option.optionId}:${option.valueId}`)
    .sort()
    .join("|") ?? "none";

const calculateItemUnitPrice = (item: CartItem) =>
  item.basePrice +
  (item.selectedOptions?.reduce(
    (sum, option) => sum + (option.priceModifier ?? 0),
    0,
  ) ?? 0);

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case "HYDRATE":
      return action.payload;
    case "SET_TABLE_ID": {
      if (state.tableId === action.payload.tableId) {
        return state;
      }
      const shouldClear =
        action.payload.clearOnChange && action.payload.tableId !== state.tableId;
      return {
        tableId: action.payload.tableId,
        items: shouldClear ? [] : state.items,
      };
    }
    case "ADD_ITEM": {
      const quantity = action.payload.quantity ?? 1;
      if (quantity <= 0) return state;
      const key = optionKey(action.payload.selectedOptions);
      const existingIndex = state.items.findIndex(
        (item) =>
          item.id === action.payload.id &&
          optionKey(item.selectedOptions) === key,
      );

      if (existingIndex !== -1) {
        const items = [...state.items];
        items[existingIndex] = {
          ...items[existingIndex],
          quantity: items[existingIndex].quantity + quantity,
        };
        return { ...state, items };
      }

      return {
        ...state,
        items: [
          ...state.items,
          {
            cartItemId: generateId(),
            quantity,
            ...action.payload,
          },
        ],
      };
    }
    case "UPDATE_QUANTITY": {
      const items = state.items
        .map((item) =>
          item.cartItemId === action.payload.cartItemId
            ? { ...item, quantity: action.payload.quantity }
            : item,
        )
        .filter((item) => item.quantity > 0);
      return { ...state, items };
    }
    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter(
          (item) => item.cartItemId !== action.payload.cartItemId,
        ),
      };
    case "CLEAR_CART":
      return {
        ...state,
        items: [],
      };
    default:
      return state;
  }
};

type CartContextValue = {
  tableId: string | null;
  items: CartItem[];
  addItem: (item: AddItemInput) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
  setTableId: (tableId: string | null, options?: { clearOnChange?: boolean }) => void;
  subtotal: number;
  totalItems: number;
  calculateItemTotal: (item: CartItem) => number;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const isHydratedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const stored = window.localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as CartState;
        dispatch({ type: "HYDRATE", payload: parsed });
      }
    } catch (error) {
      console.warn("Failed to read cart from localStorage", error);
    } finally {
      isHydratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!isHydratedRef.current || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn("Failed to persist cart to localStorage", error);
    }
  }, [state]);

  const value = useMemo<CartContextValue>(() => {
    const subtotal = state.items.reduce(
      (sum, item) => sum + calculateItemUnitPrice(item) * item.quantity,
      0,
    );

    return {
      tableId: state.tableId,
      items: state.items,
      subtotal,
      totalItems: state.items.reduce((sum, item) => sum + item.quantity, 0),
      addItem: (item) => dispatch({ type: "ADD_ITEM", payload: item }),
      updateQuantity: (cartItemId, quantity) =>
        dispatch({ type: "UPDATE_QUANTITY", payload: { cartItemId, quantity } }),
      removeItem: (cartItemId) =>
        dispatch({ type: "REMOVE_ITEM", payload: { cartItemId } }),
      clearCart: () => dispatch({ type: "CLEAR_CART" }),
      setTableId: (tableId, options) =>
        dispatch({
          type: "SET_TABLE_ID",
          payload: { tableId, clearOnChange: options?.clearOnChange },
        }),
      calculateItemTotal: (item) => calculateItemUnitPrice(item) * item.quantity,
    };
  }, [state]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = (): CartContextValue => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
