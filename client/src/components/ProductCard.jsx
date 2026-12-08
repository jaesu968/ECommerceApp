// A React Component
// This will display one album, without knowing where the data comes from
import { Link } from "react-router-dom";

const ProductCard = ({ album }) => {
  return (
    <li>
      <Link to={`/products/${album.id}`}>
        {album.image_url && (
          <img
            src={album.image_url}
            alt={`Cover of ${album.name}`}
            loading="lazy"
          />
        )}
        <h2>{album.name}</h2>
        <p>{album.artist_band_name}</p>
        <p>{album.description}</p>
        <p>${album.price}</p>
      </Link>
    </li>
  );
};

export default ProductCard;
