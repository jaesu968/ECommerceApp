// Header component
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const Header = () => {
  const { user, isLoading, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  async function handleLogout(e) {
    e.preventDefault(); // needs this to avoid full-page submission and reload - clearing all React state

    try {
      await logout();
      navigate("/");
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <header className="header">
      <p>
        <Link to="/">The Physical CD Store</Link>
      </p>
      <nav aria-label="Main">
        <ul>
          <li>
            <NavLink to="/products">Shop</NavLink>
          </li>
          <li>
            <NavLink to="/orders">Orders</NavLink>
          </li>
        </ul>
      </nav>
      <input
        aria-label="search"
        type="search"
        disabled
        placeholder="Search products"
      ></input>
      <nav aria-label="Account">
        <ul>
          <li>
            <NavLink to="/cart">Cart ({itemCount})</NavLink>
          </li>
          {isLoading ? null : user ? (
            <>
              <li>Welcome {user.name || user.username}</li>
              <li>
                <button type="button" onClick={handleLogout}>
                  Log Out
                </button>
              </li>
            </>
          ) : (
            <li>
              <NavLink to="/login">Log In</NavLink>
            </li>
          )}
        </ul>
      </nav>
    </header>
  );
};

export default Header;
