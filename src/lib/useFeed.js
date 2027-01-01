import { useEffect, useState } from "react";
import { network } from "./platform";

// Load preview feeds through the same pending/error boundary as future API reads.
export function useFeed(identity, items, online) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active)
        setResult({
          identity,
          items,
          attempt,
          online,
          status: network.current() ? "ready" : "error",
        });
    });
    return () => {
      active = false;
    };
  }, [identity, items, attempt, online]);
  const current =
    result?.identity === identity &&
    result.items === items &&
    result.attempt === attempt &&
    result.online === online;
  return {
    status: current ? result.status : "loading",
    retry: () => setAttempt((a) => a + 1),
  };
}
