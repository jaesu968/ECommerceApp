// Cart page
// import needed functions / hooks
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

const Cart = () => {
  // get the cart and its functions from context (not from props: the router
  // passes Cart no props, so reading them gave undefined and "loading" forever).
  // The names must match CartProvider exactly: a misspelled one, like
  // removeItemInCart, is just undefined, with no error until it's called.
  const { cart, itemCount, updateItemInCart, removeItemFromCart } = useCart();
  // pendingId: the album_id whose request is running, so only that row's
  // buttons are disabled. null when nothing is running.
  const [pendingId, setPendingId] = useState(null);
  const [error, setError] = useState(null);

  async function handleQuantityChange(albumId, newQuantity) {
    // set error to null as there are no errors yet
    setError(null);
    // set Pending id to the album id we are working with
    setPendingId(albumId);
    // use a try/catch/finally to handle errors from updating items in cart
    try {
      await updateItemInCart(albumId, newQuantity);
    } catch (err) {
      // caught errors show on the page (role="alert" below), not in the console
      setError(err.message);
    } finally {
      // reset pending id to null because we are no longer working with any album
      setPendingId(null);
    }
  }

  async function handleRemove(albumId) {
    // set error to null as there are no errors yet
    setError(null);
    // set Pending id to the album id we are working with
    setPendingId(albumId);
    // use a try/catch/finally to handle errors from removing items in cart
    try {
      await removeItemFromCart(albumId);
    } catch (err) {
      setError(err.message);
    } finally {
      // reset pending id to null because we are no longer working with any album
      setPendingId(null);
    }
  }

  // Early returns go below every hook call, so the hooks run in the same order
  // on every render. Check !cart first: cart.items would crash on null.
  // early return if there is no cart yet
  if (!cart) {
    return <p>Cart is loading...</p>;
  } else if (cart.items.length === 0) {
    // another early return if the cart is empty
    return (
      <>
        <h1>Your cart</h1>
        <p>Your cart is empty.</p>
        <Link to="/products">Browse albums</Link>
      </>
    );
  } else {
    // main return
    return (
      <div className="cart">
        <h1>Your cart</h1>
        {error && <p role="alert">{error}</p>}
        <p>
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </p>
        <ul className="cart-items">
          {/* ( ) not { } after =>: braces start a function body that needs a
              return, and without one every row was undefined */}
          {cart.items.map((item) => (
            // The <li> is a 4-column grid (see .cart-items li in index.css):
            // cover, details, quantity, total. Grid only places direct
            // children, so quantity and total must stay outside the details div.
            <li key={item.album_id}>
              {item.image_url && (
                <img src={item.image_url} alt={`Cover of ${item.name}`} />
              )}
              <div>
                <h2>
                  <Link to={`/products/${item.album_id}`}>{item.name}</Link>
                </h2>
                <p>{item.artist_band_name}</p>
                <button
                  type="button"
                  onClick={() => handleRemove(item.album_id)}
                  disabled={pendingId === item.album_id}
                  aria-label={`Remove ${item.name} from cart`}
                  className="remove"
                >
                  Remove
                </button>
              </div>
              <div className="quantity">
                <button
                  type="button"
                  onClick={() =>
                    handleQuantityChange(item.album_id, item.item_quantity - 1)
                  }
                  // the API rejects a quantity of 0, so "−" stops at 1 and
                  // Remove is the only way to take an album out
                  disabled={
                    item.item_quantity === 1 || pendingId === item.album_id
                  }
                  aria-label={`Decrease quantity of ${item.name}`}
                >
                  -
                </button>
                <span>{item.item_quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    handleQuantityChange(item.album_id, item.item_quantity + 1)
                  }
                  disabled={pendingId === item.album_id}
                  aria-label={`Increase quantity of ${item.name}`}
                >
                  +
                </button>
              </div>
              <p className="line-total">${item.line_total}</p>
            </li>
          ))}
        </ul>
        <section className="cart-summary">
          <h2>Order summary</h2>
          <p>Subtotal: ${cart.total}</p>
          <p>
            <Link to="/checkout">Proceed to checkout</Link>
          </p>
        </section>
        <p>
          <Link to="/products">Continue shopping</Link>
        </p>
      </div>
    );
  }
};

export default Cart;
