import { useEffect, useRef, useState } from 'react';

const NON_TEXT_INPUTS = ['checkbox', 'radio', 'button', 'submit', 'reset', 'file'];

function isEditable(el: Element | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  if (el.isContentEditable) return true;
  if (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true;
  return el.tagName === 'INPUT' && !NON_TEXT_INPUTS.includes((el as HTMLInputElement).type);
}

export function useMobileKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false);
  const baseline = useRef({ width: 0, height: 0 });

  useEffect(() => {
    const record = () => {
      const width = window.innerWidth;
      const height = window.visualViewport?.height || window.innerHeight;
      if (baseline.current.width !== width || height > baseline.current.height) baseline.current = { width, height };
    };
    const evaluate = () => {
      if (window.innerWidth >= 768) {
        setOpen(false);
        return;
      }
      record();
      const height = window.visualViewport?.height || window.innerHeight;
      const shrunk = baseline.current.height > 0 && height < baseline.current.height * 0.78;
      setOpen(shrunk && isEditable(document.activeElement));
    };
    record();
    const vv = window.visualViewport;
    vv?.addEventListener('resize', evaluate);
    window.addEventListener('resize', evaluate);
    document.addEventListener('focusin', evaluate);
    document.addEventListener('focusout', evaluate);
    return () => {
      vv?.removeEventListener('resize', evaluate);
      window.removeEventListener('resize', evaluate);
      document.removeEventListener('focusin', evaluate);
      document.removeEventListener('focusout', evaluate);
    };
  }, []);

  return open;
}
