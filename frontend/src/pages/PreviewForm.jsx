import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import FormFiller from "../components/FormFiller.jsx";
import { ErrorBox, Loading, PageHeading } from "../components/ui.jsx";
import { getForm } from "../services/api.js";

export default function PreviewForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => { getForm(id).then(setForm).catch((e) => setError(e.message)); }, [id]);

  if (error) return <ErrorBox>Could not load the form: {error}</ErrorBox>;
  if (!form) return <Loading />;
  return (
    <>
      <PageHeading eyebrow="PREVIEW" title="Preview form" subtitle="This is how your form will appear to respondents. Nothing is saved from here.">
        <button className="btn btn-light" onClick={() => navigate("/forms")}>← Back</button>
      </PageHeading>
      <FormFiller form={form} preview />
    </>
  );
}
