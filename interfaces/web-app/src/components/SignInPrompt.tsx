import { useState } from 'react';
import AuthModal from './AuthModal';

export default function SignInPrompt({ children }: { children: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="button button-small" onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && <AuthModal onClose={() => setOpen(false)} />}
    </>
  );
}
