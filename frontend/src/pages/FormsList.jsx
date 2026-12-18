import { useState } from "react";
import { useNavigate } from "react-router-dom";
import FormRow from "../components/FormRow.jsx";
import ShareModal from "../components/ShareModal.jsx";
import useForms from "../components/useForms.js";
import { ErrorBox, Loading, PageHeading, useToast } from "../components/ui.jsx";
import { deleteForm } from "../services/api.js";

export default function FormsList() {
  const navigate = useNavigate();
  const toast = useToast();
  const { forms, counts, error, reload } = useForms();
  const [search, setSearch] = useState("");
  const [shareForm, setShareForm] = useState(null);

  const remove = async (f) => {
    if (!window.confirm(`Delete "${f.title}" and all its responses? This cannot be undone.`)) return;
    try { await deleteForm(f.id); toast("Form deleted"); reload(); }
    catch (e) { toast(e.message); }
  };

  if (error) return <ErrorBox>Could not load forms: {error}</ErrorBox>;
  if (!forms) return <Loading />;

  const shown = forms.filter((f) => f.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <PageHeading eyebrow="WORKSPACE" title="My forms" subtitle="Create, manage and share all your forms in one place.">
        <button className="btn btn-primary" onClick={() => navigate("/forms/new")}>＋ Create new form</button>
      </PageHeading>
      <div className="panel">
        <div className="table-tools">
          <div className="search"><input placeholder="Search forms by name..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        </div>
        {forms.length === 0 ? (
          <div className="empty"><div className="empty-icon">▤</div><strong>No forms yet</strong><p>Your forms will appear here once you create one.</p>
            <button className="btn btn-primary" onClick={() => navigate("/forms/new")}>Create a form</button></div>
        ) : shown.length === 0 ? (
          <div className="empty">No matching forms found.</div>
        ) : (
          shown.map((f) => <FormRow key={f.id} form={f} count={counts[f.id]} onShare={setShareForm} onDelete={remove} />)
        )}
      </div>
      {shareForm && <ShareModal form={shareForm} onClose={() => setShareForm(null)} />}
    </>
  );
}
