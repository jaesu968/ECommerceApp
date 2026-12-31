// Cart page
// import needed functions / hooks
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

const Cart = () => {
  // get the cart and its functions from context
  const { cart, itemCount, updateItemInCart, removeItemFromCart } = useCart();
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
          {cart.items.map((item) => (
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
                >
                  Remove
                </button>
                <div className="quantity">
                  <button
                    type="button"
                    onClick={() =>
                      handleQuantityChange(
                        item.album_id,
                        item.item_quantity - 1,
                      )
                    }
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
                      handleQuantityChange(
                        item.album_id,
                        item.item_quantity + 1,
                      )
                    }
                    disabled={pendingId === item.album_id}
                    aria-label={`Increase quantity of ${item.name}`}
                  >
                    +
                  </button>
                </div>
                <p>Total: ${item.line_total}</p>
              </div>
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
