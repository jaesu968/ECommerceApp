// import CartContext and appropriate hooks
import { CartContext } from "./CartContext";
import { useAuth } from "./AuthContext";
import {
  getMyCart,
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
} from "../api/cart";
import { useState, useEffect } from "react";

// provide a valid cart

const CartProvider = ({ children }) => {
  // initialize state for cart
  const [cart, setCart] = useState(null);
  const { user } = useAuth();

  // load the cart whenever the user logs in or out
  useEffect(() => {
    let ignore = false;

    // if there is no one logged in: there is no cart to load.
    // Return early instead of calling setCart(null) here: the lint rule
    // react-hooks/set-state-in-effect forbids setState directly in an effect.
    // currentCart below hides the old cart after logout instead.
    if (!user) return;

    async function load() {
      // use try/catch to catch errors from getMyCart and getCart and apiFetch
      try {
        const { id } = await getMyCart();
        const dataUpdate = await getCart(id);
        if (!ignore) setCart(dataUpdate);
      } catch (err) {
        if (!ignore) console.error(err);
      }
    }

    load(); // call load to load the cart

    return () => {
      ignore = true;
    };
  }, [user]);

  // only show the cart if it belongs to whoever is logged in now.
  // After logout (no user), or while a different user's cart is still loading,
  // this is null, so the old cart never shows.
  const currentCart =
    cart && user && cart.customer_id === user.id ? cart : null;

  // These functions have no try/catch on purpose: errors reach the page that
  // called them, so it can show the API's message. Every cart route returns the
  // whole updated cart, so setCart(updated) is all that's needed, no reload.
  // The cart id comes first, matching api/cart.js: addToCart(cartId, albumId, quantity).
  async function addItemToCart(albumId, quantity) {
    const updated = await addToCart(currentCart.id, albumId, quantity);
    setCart(updated);
  }

  async function updateItemInCart(albumId, quantity) {
    const updated = await updateCartItem(currentCart.id, albumId, quantity);
    setCart(updated);
  }

  async function removeItemFromCart(albumId) {
    const updated = await removeCartItem(currentCart.id, albumId);
    setCart(updated);
  }

  // Worked out on every render, not stored in state, so it can't disagree with the cart.
  // Check currentCart first: .items on null crashes before reduce runs.
  // The 0 starts the sum as a number; without it the first "sum" is an item object.
  const itemCount = currentCart
    ? currentCart.items.reduce((sum, item) => sum + item.item_quantity, 0)
    : 0;

  return (
    <CartContext
      value={{
        cart: currentCart,
        itemCount,
        addItemToCart,
        updateItemInCart,
        removeItemFromCart,
      }}
    >
      {children}
    </CartContext>
  );
};

export default CartProvider;
