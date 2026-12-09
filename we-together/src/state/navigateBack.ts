import type { NavigateFunction, To } from 'react-router';

export function navigateBack(navigate: NavigateFunction, fallback: To = '/', state?: unknown) {
  const index = window.history.state?.idx;
  if (typeof index === 'number' && index > 0) {
    navigate(-1);
  } else {
    navigate(fallback, { replace: true, state });
  }
}
