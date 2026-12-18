import { createContext, useContext, useState } from "react";

// Demo-only account stored in this browser (same idea as the Phase 1 frontend).
// Real authentication is outside the project scope.
const USER_KEY = "formly_demo_user_v1";
const SESSION_KEY = "formly_demo_session_v1";
const NAME_KEY = "formly_profile_name";

const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };
const remove = (k) => { try { localStorage.removeItem(k); } catch { /* ignore */ } };

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export const initialsOf = (name) =>
  (name || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join("").toUpperCase() || "?";

export function AuthProvider({ children }) {
  const [loggedIn, setLoggedIn] = useState(() => read(SESSION_KEY) === "yes");
  const [name, setNameState] = useState(() => read(NAME_KEY) || "Guest");

  const signup = (n, email, password) => {
    write(USER_KEY, JSON.stringify({ name: n, email, password }));
    write(NAME_KEY, n);
    write(SESSION_KEY, "yes");
    setNameState(n);
    setLoggedIn(true);
  };

  const login = (email, password) => {
    let user = null;
    try { user = JSON.parse(read(USER_KEY) || "null"); } catch { user = null; }
    if (!user || user.email !== email || user.password !== password) return false;
    write(NAME_KEY, user.name);
    write(SESSION_KEY, "yes");
    setNameState(user.name);
    setLoggedIn(true);
    return true;
  };

  const logout = () => { remove(SESSION_KEY); setLoggedIn(false); };
  const setName = (n) => { write(NAME_KEY, n); setNameState(n); };

  return (
    <AuthCtx.Provider value={{ loggedIn, name, signup, login, logout, setName }}>
      {children}
    </AuthCtx.Provider>
  );
}
