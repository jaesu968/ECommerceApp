// Context file to let any component read the current cart

import { createContext, useContext } from "react";

export const CartContext = createContext(null);

export const useCart = () => {
  const context = useContext(CartContext);
  // check if context is null and if it is throw an error
  if (context == null) {
    throw new Error("useCart must be read inside CartProvider");
  } else {
    return context;
  }
};
