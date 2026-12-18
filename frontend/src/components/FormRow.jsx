import { Link } from "react-router-dom";
import { formatDate } from "./ui.jsx";

export default function FormRow({ form, count, onShare, onDelete }) {
  return (
    <div className="response-card">
      <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
        <div className="form-mini-icon">▤</div>
        <div>
          <strong>{form.title}</strong>
          <small>{form.questions.length} questions · Created {formatDate(form.createdAt)}</small>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 15, flexWrap: "wrap" }}>
        <span style={{ fontSize: 11, color: "#78867e" }}>{count ?? "–"} responses</span>
        <div className="row-actions">
          <Link className="tiny-btn" to={`/forms/${form.id}/edit`}>Edit</Link>
          <button className="tiny-btn" onClick={() => onShare(form)}>Share</button>
          <Link className="tiny-btn" to={`/forms/${form.id}/submissions`}>Responses</Link>
          <Link className="tiny-btn" to={`/forms/${form.id}/preview`}>Preview</Link>
          <button className="tiny-btn" onClick={() => onDelete(form)}>Delete</button>
        </div>
      </div>
    </div>
  );
}
