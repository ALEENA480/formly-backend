import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import FormFiller from "../components/FormFiller.jsx";
import { Loading } from "../components/ui.jsx";
import { getPublicForm, submitResponse } from "../services/api.js";

export default function PublicForm() {
  const { token } = useParams();
  const [form, setForm] = useState(undefined);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    getPublicForm(token).then(setForm).catch((e) => { setForm(null); setError(e.message); });
  }, [token]);

  return (
    <div className="public-shell">
      <div className="public-top"><Link className="brand" to="/"><span className="brand-mark">F</span><span>formly</span></Link></div>
      <div className="public-main">
        {form === undefined ? <Loading /> : form === null ? (
          <div className="panel empty center-box">
            <div className="empty-icon">▤</div><strong>This form is not available</strong>
            <p>{error && !/not found/i.test(error) ? error : "The link may be wrong or the form was deleted."}</p>
          </div>
        ) : done ? (
          <div className="public-form panel empty">
            <div className="empty-icon">✓</div><strong>Response submitted!</strong>
            <p>Thank you. Your response to “{form.title}” has been recorded.</p>
          </div>
        ) : (
          <FormFiller form={form} onSubmit={async (answers) => { await submitResponse(form.id, answers); setDone(true); }} />
        )}
      </div>
    </div>
  );
}
