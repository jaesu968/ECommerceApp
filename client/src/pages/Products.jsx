// this Fetches the albums and
// decides whether to show loading=, an error or the grid
import { useState, useEffect } from 'react';
import { getAlbums } from '../api/albums';
import ProductCard from '../components/ProductCard';

const Products = () => {
    // store results of fetching albums
    // intialize an array to store the albums
    const [albums, setAlbums] = useState([]);
    // initialize a state to keep track of if albums are loading or not
    // loading starts as true because the fetch begins as soon as the page appears.
    const [loading, setLoading] = useState(true);
    // intialize another state to keep track of error messages
    const [error, setError] = useState(null);

    // use useEffect to fetch albums
    useEffect(() => {
        let ignore = false;

        async function load() {
            // use try/catch to catch Errors apiFetch throws in client.js
            try {
                const data = await getAlbums();
                if(!ignore) setAlbums(data);
            } catch (err){
                if(!ignore) setError(err.message);
            } finally {
                if(!ignore) setLoading(false); // for when loading finishes
            }
        }

        load(); // call load to load albums

        // Deal with the user leaving the page before data arrives
        // React run the returned function when the page closes
        // 'ignore' then stops state being set on a page that is gone

        return () => { ignore = true; };
    }, []);

    if(loading){
        return(
            <p>Loading albums...</p>
        )
    } else if (error){
        return(
            <p role="alert">{error}</p>
        )
    } else {
    return (
        <>
        <h1>
            All albums
        </h1>
        <p>{albums.length} albums</p>
        <ul className="product-grid">
            {albums.map(album => (
                <ProductCard key={album.id} album={album} />
            ))}
        </ul>
        </>
    )
    }
}

export default Products;