import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ErrorBox, Loading, PageHeading, formatDateTime } from "../components/ui.jsx";
import { getForm, getSubmissions } from "../services/api.js";

export default function Submissions() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getForm(id), getSubmissions(id)])
      .then(([f, s]) => { setForm(f); setData(s); })
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <ErrorBox>Could not load responses: {error}</ErrorBox>;
  if (!form || !data) return <Loading />;

  return (
    <>
      <PageHeading eyebrow="RESPONSES" title={form.title} subtitle={`${data.rows.length} response${data.rows.length === 1 ? "" : "s"}`}>
        <button className="btn btn-light" onClick={() => navigate("/forms")}>← Back to forms</button>
      </PageHeading>

      {!data.hasAnswers && data.rows.length > 0 && (
        <div className="notice">The backend does not return answers yet, so only submission dates are shown. Add the backend patch (endpoint <code>/submissions/{"{formId}"}/details</code>) to see the answers.</div>
      )}

      {data.rows.length === 0 ? (
        <div className="panel empty"><div className="empty-icon">▧</div><strong>No responses yet</strong><p>Share the form link to collect some.</p></div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th><th>Submitted</th>
                {data.hasAnswers && form.questions.map((q) => <th key={q.id}>{q.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {data.rows.map((r, i) => (
                <tr key={r.id}>
                  <td>{i + 1}</td><td>{formatDateTime(r.submittedAt)}</td>
                  {data.hasAnswers && form.questions.map((q) => <td key={q.id}>{r.answers[String(q.id)] || "—"}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
