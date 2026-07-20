import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Home,
  PlusCircle,
  Bookmark,
  FileText,
  User,
  LogOut,
  Menu,
  X,
  PenSquare,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);

  // ==========================================
  // Auth Context
  // ==========================================

  const {
    user,
    token,
    logout,
  } = useAuth();

  const logoutHandler = () => {
    logout();

    setMenuOpen(false);

    navigate("/login", {
      replace: true,
    });
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const navClass = ({ isActive }) =>
    `flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-300 ${
      isActive
        ? "bg-blue-600 text-white shadow-md"
        : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"
    }`;

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white/90 backdrop-blur-lg shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">

        {/* Logo */}

        <Link
          to={token ? "/dashboard" : "/"}
          onClick={closeMenu}
          className="flex items-center gap-2"
        >
          <PenSquare
            size={30}
            className="text-blue-600"
          />

          <span className="text-2xl font-bold tracking-tight text-gray-800">
            BlogSphere
          </span>
        </Link>

        {/* Desktop Navigation */}

        <div className="hidden items-center gap-2 lg:flex">
            {!token && (
            <>
              <NavLink
                to="/"
                className={navClass}
              >
                <Home size={18} />
                Home
              </NavLink>

              <NavLink
                to="/login"
                className={navClass}
              >
                Login
              </NavLink>

              <NavLink
                to="/register"
                className={navClass}
              >
                Register
              </NavLink>
            </>
          )}

          {token && (
            <>
              <NavLink
                to="/dashboard"
                className={navClass}
              >
                <LayoutDashboard size={18} />
                Dashboard
              </NavLink>

              <NavLink
                to="/create-post"
                className={navClass}
              >
                <PlusCircle size={18} />
                Create
              </NavLink>

              <NavLink
                to="/bookmarks"
                className={navClass}
              >
                <Bookmark size={18} />
                Bookmarks
              </NavLink>

              <NavLink
                to="/my-posts"
                className={navClass}
              >
                <FileText size={18} />
                My Posts
              </NavLink>

              <NavLink
                to="/profile"
                className={navClass}
              >
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name || "Profile"}
                    className="h-8 w-8 rounded-full border-2 border-blue-500 object-cover transition-all duration-300"
                  />
                ) : (
                  <User size={18} />
                )}

                <span>Profile</span>
              </NavLink>

              <button
                onClick={logoutHandler}
                className="flex items-center gap-2 rounded-xl px-4 py-2 font-semibold text-red-600 transition-all duration-300 hover:bg-red-50"
              >
                <LogOut size={18} />
                Logout
              </button>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg p-2 transition hover:bg-gray-100 lg:hidden"
        >
          {menuOpen ? (
            <X size={24} />
          ) : (
            <Menu size={24} />
          )}
        </button>
      </div>

      {/* Mobile Menu */}

      {menuOpen && (
        <div className="border-t border-gray-200 bg-white lg:hidden">
          <div className="flex flex-col gap-2 p-4">
            {!token && (
              <>
                <NavLink
                  to="/"
                  className={navClass}
                  onClick={closeMenu}
                >
                  <Home size={18} />
                  Home
                </NavLink>

                <NavLink
                  to="/login"
                  className={navClass}
                  onClick={closeMenu}
                >
                  Login
                </NavLink>

                <NavLink
                  to="/register"
                  className={navClass}
                  onClick={closeMenu}
                >
                  Register
                </NavLink>
              </>
            )}

            {token && (
              <>
                <NavLink
                  to="/dashboard"
                  className={navClass}
                  onClick={closeMenu}
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </NavLink>

                <NavLink
                  to="/create-post"
                  className={navClass}
                  onClick={closeMenu}
                >
                  <PlusCircle size={18} />
                  Create
                </NavLink>

                <NavLink
                  to="/bookmarks"
                  className={navClass}
                  onClick={closeMenu}
                >
                  <Bookmark size={18} />
                  Bookmarks
                </NavLink>

                <NavLink
                  to="/my-posts"
                  className={navClass}
                  onClick={closeMenu}
                >
                  <FileText size={18} />
                  My Posts
                </NavLink>

                <NavLink
                  to="/profile"
                  className={navClass}
                  onClick={closeMenu}
                >
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name || "Profile"}
                      className="h-8 w-8 rounded-full border-2 border-blue-500 object-cover transition-all duration-300"
                    />
                  ) : (
                    <User size={18} />
                  )}

                  <span>Profile</span>
                </NavLink>

                <button
                  onClick={logoutHandler}
                  className="flex items-center gap-2 rounded-xl px-4 py-2 font-semibold text-red-600 transition-all duration-300 hover:bg-red-50"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;