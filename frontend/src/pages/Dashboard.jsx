import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import FormRow from "../components/FormRow.jsx";
import ShareModal from "../components/ShareModal.jsx";
import useForms from "../components/useForms.js";
import { ErrorBox, Loading, PageHeading, useToast } from "../components/ui.jsx";
import { deleteForm } from "../services/api.js";

export default function Dashboard() {
  const { name } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const { forms, summary, counts, error, reload } = useForms();
  const [shareForm, setShareForm] = useState(null);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const remove = async (f) => {
    if (!window.confirm(`Delete "${f.title}" and all its responses? This cannot be undone.`)) return;
    try { await deleteForm(f.id); toast("Form deleted"); reload(); }
    catch (e) { toast(e.message); }
  };

  if (error) return <ErrorBox>Could not load the dashboard: {error}</ErrorBox>;
  if (!forms) return <Loading />;

  const totalForms = summary?.totalForms ?? forms.length;
  const totalResp = summary?.totalSubmissions;
  const avg = totalResp != null && totalForms ? (totalResp / totalForms).toFixed(1) : "–";

  return (
    <>
      <PageHeading eyebrow="YOUR WORKSPACE" title={`${greeting}, ${name} ✦`} subtitle="Here’s what’s happening with your forms today.">
        <button className="btn btn-primary" onClick={() => navigate("/forms/new")}>＋ Create new form</button>
      </PageHeading>

      <div className="stats">
        <div className="stat-card"><div className="stat-top">Total forms <span className="stat-icon">▤</span></div><div className="stat-value">{totalForms}</div><div className="stat-note">Forms in your workspace</div></div>
        <div className="stat-card"><div className="stat-top">Total responses <span className="stat-icon">▧</span></div><div className="stat-value">{totalResp ?? "–"}</div><div className="stat-note">Submissions received</div></div>
        <div className="stat-card"><div className="stat-top">Responses per form <span className="stat-icon">↗</span></div><div className="stat-value">{avg}</div><div className="stat-note">Average across all forms</div></div>
      </div>

      <div className="section-row"><h2>Quick actions</h2></div>
      <div className="quick-grid">
        <button className="quick-card" onClick={() => navigate("/forms/new")}><div className="quick-icon">＋</div><strong>Create a new form</strong><small>Start with a blank form and add questions.</small></button>
        <button className="quick-card" onClick={() => navigate("/forms")}><div className="quick-icon">▤</div><strong>Manage your forms</strong><small>Edit, share or delete your forms.</small></button>
        <button className="quick-card" onClick={() => navigate("/analytics")}><div className="quick-icon">◔</div><strong>See analytics</strong><small>Charts and an AI summary of responses.</small></button>
      </div>

      <div className="section-row"><h2>Recently created</h2><Link className="muted-link" to="/forms">View all forms →</Link></div>
      {forms.length ? (
        <div className="panel">{forms.slice(0, 4).map((f) => <FormRow key={f.id} form={f} count={counts[f.id]} onShare={setShareForm} onDelete={remove} />)}</div>
      ) : (
        <div className="panel empty">
          <div className="empty-icon">▤</div><strong>Your workspace is ready</strong>
          <p>Create your first form to start collecting responses.</p>
          <button className="btn btn-primary" onClick={() => navigate("/forms/new")}>＋ Create your first form</button>
        </div>
      )}
      {shareForm && <ShareModal form={shareForm} onClose={() => setShareForm(null)} />}
    </>
  );
}
