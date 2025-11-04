"use client";

import { CartProvider } from "@/context/CartContext";

const Providers = ({ children }: { children: React.ReactNode }) => (
  <CartProvider>{children}</CartProvider>
);

export default Providers;
