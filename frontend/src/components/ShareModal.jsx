import { Modal, useToast } from "./ui.jsx";

export default function ShareModal({ form, onClose }) {
  const toast = useToast();
  const link = `${window.location.origin}/form/${form.token}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast("Link copied to clipboard");
    } catch {
      document.getElementById("shareUrl")?.select();
      toast("Select the link and copy it manually");
    }
  };

  return (
    <Modal onClose={onClose}>
      <h2>Share your form</h2>
      <p>Anyone with this link can open and submit your form.</p>
      <label>Shareable link</label>
      <div className="share-box">
        <input id="shareUrl" readOnly value={link} onFocus={(e) => e.target.select()} />
        <button className="btn btn-primary" onClick={copy}>Copy</button>
      </div>
      <div className="modal-actions">
        <button className="btn btn-light" onClick={onClose}>Done</button>
        <a className="btn btn-primary" href={`/form/${form.token}`} target="_blank" rel="noreferrer">Open form</a>
      </div>
    </Modal>
  );
}
