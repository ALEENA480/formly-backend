import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import Layout from "./components/Layout.jsx";
import Welcome from "./pages/Welcome.jsx";
import Auth from "./pages/Auth.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import FormsList from "./pages/FormsList.jsx";
import FormBuilder from "./pages/FormBuilder.jsx";
import PreviewForm from "./pages/PreviewForm.jsx";
import PublicForm from "./pages/PublicForm.jsx";
import Responses from "./pages/Responses.jsx";
import Submissions from "./pages/Submissions.jsx";
import Analytics from "./pages/Analytics.jsx";

function RequireAuth({ children }) {
  const { loggedIn } = useAuth();
  return loggedIn ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { loggedIn } = useAuth();
  return (
    <Routes>
      <Route path="/" element={loggedIn ? <Navigate to="/dashboard" replace /> : <Welcome />} />
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/signup" element={<Auth mode="signup" />} />
      <Route path="/form/:token" element={<PublicForm />} />
      <Route element={<RequireAuth><Layout /></RequireAuth>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/forms" element={<FormsList />} />
        <Route path="/forms/new" element={<FormBuilder />} />
        <Route path="/forms/:id/edit" element={<FormBuilder />} />
        <Route path="/forms/:id/preview" element={<PreviewForm />} />
        <Route path="/forms/:id/submissions" element={<Submissions />} />
        <Route path="/responses" element={<Responses />} />
        <Route path="/analytics" element={<Analytics />} />
      </Route>
      <Route path="*" element={<div className="center-box center"><h2>Page not found</h2><p className="muted">The page you opened does not exist.</p><a className="btn btn-primary" href="/">Go to home</a></div>} />
    </Routes>
  );
}
