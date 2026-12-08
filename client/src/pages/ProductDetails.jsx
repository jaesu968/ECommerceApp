import { useState, useEffect } from "react";
import { getAlbum } from "../api/albums";
import { useParams, Link } from "react-router-dom";
// import CSS here

const ProductDetails = () => {
  const { id } = useParams(); // the route is /products/:id
  // store results of fetching albums
  // initialize state with no album
  const [album, setAlbum] = useState(null);
  // initialize state to keep track if an album is loading
  // loading starts are true because the fetch begins as soon as the page appears.
  const [loading, setLoading] = useState(true);
  // initialize another state to keep track of error messages
  const [error, setError] = useState(null);

  // use useEffect to fetch the correct album
  useEffect(() => {
    let ignore = false;

    async function load() {
      // use try/catch to catch errors apiFecth throw in client.js
      try {
        const data = await getAlbum(id);
        if (!ignore) setAlbum(data);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load(); // call load to load the album

    // Deal with the user leaving the page before data arrives
    // React run the returned function when the page closes
    // 'ignore' then stops state being set on a page that is gone

    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) {
    return <p>Loading selected album...</p>;
  } else if (error) {
    return (
      <>
        <p role="alert">{error}</p>
        <p>
          <Link to={`/products`}>Back to all albums</Link>
        </p>
      </>
    );
  } else {
    return (
      <div>
        <p>
          <Link to={`/products`}>Back to all albums</Link>
        </p>
        <div className="product-details">
          {album.image_url && (
            <img src={album.image_url} alt={`Cover of ${album.name}`} />
          )}
          <div>
            <p>Artist/Band: {album.artist_band_name}</p>
            <h1>Album: {album.name}</h1>
            <p>Price: ${album.price}</p>
            <p>Genre: {album.genre}</p>
            <p>Description: {album.description}</p>
            <h2>Track list</h2>
            {album.songs.length > 0 ? (
              <ol>
                {album.songs.map((song) => (
                  <li key={song.id}>{song.name}</li>
                ))}
              </ol>
            ) : (
              <p>Track List is not available yet.</p>
            )}
          </div>
        </div>
      </div>
    );
  }
};

export default ProductDetails;
