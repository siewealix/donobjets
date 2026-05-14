import { useEffect } from "react";

export function useFocusOnMount(ref) {
  useEffect(() => {
    if (ref.current) {
      ref.current.focus();
    }
  }, [ref]);
}
