// getAlbums and getAlbum(id), which use the helper.

import { apiFetch } from "./client";

export function getAlbums() {
  return apiFetch("/albums");
}

export function getAlbum(id) {
  return apiFetch(`/albums/${id}`);
}
