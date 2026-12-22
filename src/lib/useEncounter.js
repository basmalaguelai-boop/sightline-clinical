import { useEffect, useState } from "react";
import { ensureSeeded, getEncounter, saveEncounter, subscribe } from "@/lib/localStore";

export function useEncounter(id) {
  const [encounter, setEncounter] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return undefined;
    ensureSeeded();
    setEncounter(getEncounter(id));
    setLoading(false);
    return subscribe(() => setEncounter(getEncounter(id)));
  }, [id]);

  const save = (patch) => {
    const next = saveEncounter(id, patch);
    setEncounter(next);
    return next;
  };

  return { encounter, loading, save };
}