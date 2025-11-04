import { useEffect } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CheckoutPage from "@/app/order/checkout/page";
import { CartProvider, useCart } from "@/context/CartContext";

const pushMock = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

const CartSetup = () => {
  const { addItem, setTableId } = useCart();

  useEffect(() => {
    setTableId("12");
    addItem({
      id: "coffee-latte",
      name: "Iced Coffee Latte",
      basePrice: 500,
      quantity: 2,
    });
    // テスト用のセットアップなので依存配列は固定
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
};

describe("CheckoutPage", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    pushMock.mockReset();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ orderId: "ORD-XYZ" }),
    }) as jest.Mock;
  });

  afterEach(() => {
    (global.fetch as jest.Mock).mockReset();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("sends order payload and redirects to status page", async () => {
    render(
      <CartProvider>
        <CartSetup />
        <CheckoutPage />
      </CartProvider>,
    );

    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "注文手続き" })).toBeInTheDocument(),
    );

    await userEvent.type(screen.getByLabelText("お名前"), "山田太郎");
    await userEvent.click(screen.getByRole("button", { name: "注文を送信" }));

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));
    const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
    expect(fetchCall[0]).toBe("/api/orders");

    const body = JSON.parse(fetchCall[1].body as string);
    expect(body.tableId).toBe("12");
    expect(body.total).toBe(1100); // 1000 + 10% VAT
    expect(body.items[0]).toMatchObject({
      id: "coffee-latte",
      qty: 2,
    });

    await waitFor(() =>
      expect(pushMock).toHaveBeenCalledWith(
        expect.stringContaining("/order/status/ORD-XYZ"),
      ),
    );
  });
});
