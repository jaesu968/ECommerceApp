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

    // if there is no one logged in: there is no cart to load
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
