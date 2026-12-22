import { useSearchParams } from 'react-router-dom';

/**
 * Which design option to show, from the URL (?components=steps, ?tests=dates).
 * Only read in development, like the timeline's picker: production always
 * shows the default. Falls back when the option has no data in this area.
 */
export const useDesignOption = (param, options, fallback) => {
  const [params, setParams] = useSearchParams();
  const keys = Object.keys(options);
  const requested = import.meta.env.DEV ? params.get(param) : null;
  const current = [requested, fallback].find((k) => keys.includes(k)) ?? keys[0];

  const pick = (key) => {
    const p = new URLSearchParams(params);
    p.set(param, key);
    setParams(p, { replace: true, preventScrollReset: true });
  };

  return { current, pick, showPicker: import.meta.env.DEV && keys.length > 1 };
};
