import { Link } from "react-router-dom";
import useForms from "../components/useForms.js";
import { ErrorBox, Loading, PageHeading, formatDate } from "../components/ui.jsx";

export default function Responses() {
  const { forms, counts, error } = useForms();
  if (error) return <ErrorBox>Could not load responses: {error}</ErrorBox>;
  if (!forms) return <Loading />;
  return (
    <>
      <PageHeading eyebrow="WORKSPACE" title="Responses" subtitle="Choose a form to review the answers people submitted." />
      <div className="panel">
        {forms.length === 0 ? (
          <div className="empty"><div className="empty-icon">▧</div><strong>No responses yet</strong><p>Create and share a form to start collecting responses.</p></div>
        ) : forms.map((f) => (
          <div className="response-card" key={f.id}>
            <div><strong>{f.title}</strong><small>Created {formatDate(f.createdAt)}</small></div>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <span className="response-count">{counts[f.id] ?? "–"}</span>
              <Link className="btn btn-light" to={`/forms/${f.id}/submissions`}>View responses</Link>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
