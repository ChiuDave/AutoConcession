import { useState } from "react";
import { Link } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";

const LINKS = [
  { to: "/", label: "Accueil" },
  { to: "/dashboard", label: "Voitures" },
  { to: "/about", label: "À propos" },
  { to: "/contact", label: "Contact" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 w-full bg-white shadow-md z-40">
      <div className="container mx-auto flex flex-wrap items-center justify-between p-4">
        {/* Logo */}
        <Link to="/" className="text-2xl font-bold text-blue-600">AutoConcession</Link>

        {/* Menu button, phones only */}
        <button
          type="button"
          aria-label={isOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={isOpen}
          aria-controls="navbar-links"
          onClick={() => setIsOpen(!isOpen)}
          className="sm:hidden p-1 text-2xl text-gray-700 hover:text-blue-600"
        >
          {isOpen ? <FaTimes /> : <FaBars />}
        </button>

        {/* Navigation links: a column under the logo on phones, a row otherwise */}
        <ul
          id="navbar-links"
          className={`${isOpen ? "flex" : "hidden"} w-full flex-col pt-2 sm:flex sm:w-auto sm:flex-row sm:space-x-6 sm:pt-0`}
        >
          {LINKS.map(({ to, label }) => (
            <li key={to}>
              <Link
                to={to}
                onClick={() => setIsOpen(false)}
                className="block py-3 sm:py-0 text-gray-700 hover:text-blue-600"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
