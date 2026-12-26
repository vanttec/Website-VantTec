import { useCallback, useState } from 'react';
import Lightbox from './Lightbox';

/**
 * One lightbox per view. `open(items, i)` shows item i of a list; render
 * `lightbox` anywhere in the view.
 */
export const useLightbox = () => {
  const [state, setState] = useState(null);
  const open = useCallback((items, index = 0) => setState({ items, index }), []);
  const close = useCallback(() => setState(null), []);
  const setIndex = useCallback((index) => setState((s) => (s ? { ...s, index } : s)), []);

  const lightbox = state ? (
    <Lightbox items={state.items} index={state.index} onIndex={setIndex} onClose={close} />
  ) : null;

  return { open, lightbox };
};
