import { useEffect, useState } from 'react';

export function ScrollHint() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 40) {
        setVisible(false);
        window.removeEventListener('scroll', onScroll);
      }
    };
    if (window.scrollY > 40) {
      setVisible(false);
      return;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
      <button
        type="button"
        onClick={() => window.scrollBy({ top: 380, behavior: 'smooth' })}
        className="pointer-events-auto neo-btn-sm bg-[#ffe500] px-4 py-2 font-mono text-xs font-bold tracking-[0.1em] uppercase text-[#0c0c0c]"
      >
        ↓ Scroll for more..
      </button>
    </div>
  );
}
