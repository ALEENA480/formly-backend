import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";

export default function Auth({ mode }) {
  const signup = mode === "signup";
  const { loggedIn, signup: doSignup, login } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (loggedIn) return <Navigate to="/dashboard" replace />;

  const submit = (e) => {
    e.preventDefault();
    setError("");
    const mail = email.trim().toLowerCase();
    if (signup) {
      if (!name.trim()) return setError("Please enter your name.");
      doSignup(name.trim(), mail, password);
      navigate("/dashboard");
    } else if (login(mail, password)) {
      navigate("/dashboard");
    } else {
      setError("Account not found or password is incorrect. Please sign up first.");
    }
  };

  return (
    <section className="auth-screen">
      <div className="auth-card">
        <Link className="back-home" to="/" style={{ textDecoration: "none", display: "inline-block" }}>← Back to home</Link>
        <Link className="brand auth-brand" to="/"><span className="brand-mark">F</span><span>formly</span></Link>
        <h1>{signup ? "Create your account" : "Welcome back"}</h1>
        <p className="auth-sub">{signup ? "Set up your workspace and start creating forms." : "Log in to continue to your Formly workspace."}</p>
        <form onSubmit={submit}>
          {signup && (<><label htmlFor="n">Full name</label><input id="n" required maxLength={45} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} /></>)}
          <label htmlFor="e">Email address</label>
          <input id="e" type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <label htmlFor="p">Password</label>
          <input id="p" type="password" required minLength={signup ? 6 : undefined} placeholder={signup ? "At least 6 characters" : "Your password"} value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p className="field-error" role="alert">{error}</p>}
          <button className="btn btn-primary auth-submit" type="submit">{signup ? "Create account" : "Log in"}</button>
        </form>
        <p className="auth-switch">
          {signup ? "Already have an account? " : "New to Formly? "}
          <Link to={signup ? "/login" : "/signup"} style={{ color: "#247658", fontWeight: 700, textDecoration: "none" }}>{signup ? "Log in" : "Create an account"}</Link>
        </p>
        <p className="auth-note">Demo account · Information is stored only in this browser.</p>
      </div>
    </section>
  );
}
