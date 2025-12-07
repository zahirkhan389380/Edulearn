import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { FiUser, FiShoppingCart, FiHeart, FiLogOut } from 'react-icons/fi';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <h2>Eduverse</h2>
        </Link>

        <div className="navbar-menu">
          <Link to="/courses" className="nav-link">Courses</Link>
          
          {user ? (
            <>
              {user.role === 'student' && (
                <>
                  <Link to="/wishlist" className="nav-link">
                    <FiHeart /> Wishlist
                  </Link>
                  <Link to="/cart" className="nav-link">
                    <FiShoppingCart /> Cart
                  </Link>
                  <Link to="/dashboard" className="nav-link">
                    <FiUser /> Dashboard
                  </Link>
                </>
              )}
              
              {user.role === 'instructor' && (
                <Link to="/instructor/dashboard" className="nav-link">
                  Instructor Dashboard
                </Link>
              )}
              
              {user.role === 'admin' && (
                <Link to="/admin" className="nav-link">Admin Panel</Link>
              )}
              
              <Link to="/profile" className="nav-link">
                <FiUser /> Profile
              </Link>
              <button onClick={handleLogout} className="nav-link">
                <FiLogOut /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="nav-link btn-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

