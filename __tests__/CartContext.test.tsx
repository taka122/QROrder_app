import { act, renderHook } from "@testing-library/react";
import { CartProvider, useCart } from "@/context/CartContext";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <CartProvider>{children}</CartProvider>
);

describe("CartContext", () => {
  it("adds items to the cart and aggregates identical options", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.setTableId("12");
      result.current.addItem({
        id: "coffee-latte",
        name: "Iced Coffee Latte",
        basePrice: 500,
        description: "Test",
        selectedOptions: [
          { optionId: "size", valueId: "m", label: "M", priceModifier: 50 },
        ],
      });
    });

    act(() => {
      result.current.addItem({
        id: "coffee-latte",
        name: "Iced Coffee Latte",
        basePrice: 500,
        selectedOptions: [
          { optionId: "size", valueId: "m", label: "M", priceModifier: 50 },
        ],
      });
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0]?.quantity).toBe(2);
    expect(result.current.subtotal).toBe(1100);
    expect(result.current.totalItems).toBe(2);
  });

  it("clears the cart", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addItem({
        id: "salmon-bowl",
        name: "Salmon Bowl",
        basePrice: 900,
      });
    });

    act(() => {
      result.current.clearCart();
    });

    expect(result.current.items).toHaveLength(0);
    expect(result.current.subtotal).toBe(0);
  });
});
