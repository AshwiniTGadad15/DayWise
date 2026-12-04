import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Menu,
  Plus,
  Search,
  X,
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { navigationGroups } from "../data/navigation";

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <NavLink to="/dashboard" className="brand-lockup" onClick={onNavigate}>
        <span className="brand-mark">d.</span>
        <span className="brand-name">daywise</span>
      </NavLink>

      <NavLink
        to="/assistant"
        className="new-chat-button"
        onClick={onNavigate}
      >
        <Plus size={17} strokeWidth={2.2} />
        <span>New conversation</span>
        <span className="shortcut-key">⌘ K</span>
      </NavLink>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {navigationGroups.map((group) => (
          <div className="nav-group" key={group.label}>
            <p className="nav-group-label">{group.label}</p>
            {group.items.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `nav-link${isActive ? " active" : ""}`
                }
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-note">
          <span className="note-icon">✳</span>
          <div>
            <strong>A little more clarity.</strong>
            <p>Your thoughtful space for the day.</p>
          </div>
        </div>
        <NavLink className="account-chip" to="/profile" onClick={onNavigate}>
          <span className="avatar">A</span>
          <span className="account-copy">
            <strong>Alex Morgan</strong>
            <small>Personal space</small>
          </span>
          <ArrowUpRight size={15} />
        </NavLink>
      </div>
    </>
  );
}

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const currentPage = navigationGroups
    .flatMap((group) => group.items)
    .find((item) => item.path === location.pathname);
  const title = currentPage?.label ?? "Daywise";

  return (
    <div className="app-frame">
      <aside className="sidebar desktop-sidebar">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.button
              aria-label="Close navigation"
              className="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.18 }}
              onClick={() => setMenuOpen(false)}
            />
            <motion.aside
              className="sidebar mobile-sidebar"
              initial={reduceMotion ? false : { x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: reduceMotion ? 0 : 0.22 }}
            >
              <div className="mobile-sidebar-close">
                <span>Menu</span>
                <button
                  className="icon-button"
                  aria-label="Close navigation"
                  onClick={() => setMenuOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>
              <SidebarContent onNavigate={() => setMenuOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-leading">
            <button
              className="icon-button mobile-menu-button"
              aria-label="Open navigation"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={20} />
            </button>
            <span className="mobile-brand">daywise<span>.</span></span>
            <span className="topbar-section">{title}</span>
          </div>
          <div className="topbar-actions">
            <button
              className="search-trigger"
              onClick={() => navigate("/history")}
              aria-label="Search conversation history"
            >
              <Search size={16} />
              <span>Search</span>
              <kbd>/</kbd>
            </button>
            <span className="topbar-divider" />
            <button
              className="topbar-avatar"
              aria-label="Open profile"
              onClick={() => navigate("/profile")}
            >
              A
            </button>
          </div>
        </header>
        <main className="page-content" key={location.pathname}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
