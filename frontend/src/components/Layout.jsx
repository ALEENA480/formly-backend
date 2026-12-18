import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { initialsOf, useAuth } from "../auth.jsx";
import { Modal, useToast } from "./ui.jsx";

const NAV = [
  ["/dashboard", "▦", "Dashboard"],
  ["/forms", "▤", "My forms"],
  ["/responses", "▧", "Responses"],
  ["/analytics", "◔", "Analytics"],
];

function crumbFor(p) {
  if (p.startsWith("/forms/new") || p.includes("/edit")) return "Form builder";
  if (p.includes("/preview")) return "Preview form";
  if (p.includes("/submissions")) return "Submissions";
  if (p.startsWith("/forms")) return "My forms";
  if (p.startsWith("/responses")) return "Responses";
  if (p.startsWith("/analytics")) return "Analytics";
  return "Dashboard";
}

export default function Layout() {
  const { name, setName, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [modal, setModal] = useState(null); // "profile" | "tips" | null
  const [draftName, setDraftName] = useState(name);
  const initials = initialsOf(name);

  const openProfile = () => { setDraftName(name); setModal("profile"); };
  const saveName = () => {
    if (!draftName.trim()) return toast("Please enter your name");
    setName(draftName.trim());
    setModal(null);
    toast("Profile updated");
  };
  const doLogout = () => { logout(); setModal(null); navigate("/"); };

  return (
    <div className="app-shell">
      <aside className={"sidebar" + (open ? " open" : "")}>
        <Link className="brand" to="/dashboard">
          <span className="brand-mark">F</span><span>formly</span>
        </Link>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {NAV.map(([to, icon, label]) => (
            <NavLink key={to} to={to} className="nav-link" onClick={() => setOpen(false)}>
              <span>{icon}</span> {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">✦</div>
            <strong>Need a hand?</strong>
            <p>Build better forms with a little help.</p>
            <button className="text-button" onClick={() => setModal("tips")}>Explore tips →</button>
          </div>
          <button className="profile" type="button" onClick={openProfile} aria-label="Open profile menu">
            <div className="avatar">{initials}</div>
            <div className="profile-info"><strong>{name}</strong><small>Workspace owner</small></div>
            <span className="dots">•••</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Open menu">☰</button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{crumbFor(pathname)}</strong></div>
          <div className="top-actions">
            <button className="avatar small" style={{ border: 0, cursor: "pointer" }} onClick={openProfile} aria-label="Open account">{initials}</button>
          </div>
        </header>
        <div className="content"><Outlet /></div>
      </main>

      {modal === "tips" && (
        <Modal onClose={() => setModal(null)}>
          <h2>Quick form-building tips</h2>
          <p>• Use a clear title and short description.<br />• Keep each question focused on one thing.<br />• Mark important questions as required.<br />• Preview your form before sharing it.</p>
          <div className="modal-actions"><button className="btn btn-primary" onClick={() => setModal(null)}>Got it</button></div>
        </Modal>
      )}
      {modal === "profile" && (
        <Modal onClose={() => setModal(null)}>
          <h2>Workspace profile</h2>
          <p>Update the name shown in your Formly workspace.</p>
          <label htmlFor="pname">Full name</label>
          <input id="pname" className="field" value={draftName} maxLength={45} onChange={(e) => setDraftName(e.target.value)} />
          <div className="modal-actions">
            <button className="btn btn-light" onClick={doLogout}>Log out</button>
            <button className="btn btn-primary" onClick={saveName}>Save changes</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
