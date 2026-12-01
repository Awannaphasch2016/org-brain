// Shows a form's refusal or validation summary; role="alert" so screen readers announce it.
export default function FormMessage({ state, subject = 'The change' }) {
  if (!state) return null;
  if (state.kind === 'validation') {
    return <p role="alert" className="notice error">{subject} was not saved. Correct the fields marked below.</p>;
  }
  if (state.message) return <p role="alert" className="notice error">{state.message}</p>;
  return null;
}
