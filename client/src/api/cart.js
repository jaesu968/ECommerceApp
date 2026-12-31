// file to work with cart
// import apiFetch from client - allowing connections to the backend
import { apiFetch } from "./client";

// POST /cart creates your cart the first time and returns the same one after that,
// as { id, customer_id } only. getCart(id) fetches the items and total.
export function getMyCart() {
  return apiFetch("/cart", {
    method: "POST",
  });
}

export function getCart(cartId) {
  return apiFetch(`/cart/${cartId}`);
}

export function addToCart(cartId, albumId, quantity) {
  return apiFetch(`/cart/${cartId}/items`, {
    method: "POST",
    // body keys must match the API's names exactly, or it answers 400
    body: { album_id: albumId, item_quantity: quantity },
  });
}

export function updateCartItem(cartId, albumId, quantity) {
  return apiFetch(`/cart/${cartId}/items/${albumId}`, {
    method: "PUT",
    body: { item_quantity: quantity },
  });
}

export function removeCartItem(cartId, albumId) {
  return apiFetch(`/cart/${cartId}/items/${albumId}`, {
    method: "DELETE",
  });
}
