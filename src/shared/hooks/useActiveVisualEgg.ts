import { useSyncExternalStore } from "react";
import { useFilter } from "./useFilter";
import {
  getVisualEggOverride,
  resolveActiveVisualEgg,
  subscribeVisualEggOverride,
  type VisualEggId,
} from "../utils/visualEasterEggs";

export const useActiveVisualEgg = (): {
  activeEgg: VisualEggId | null;
  isPreviewOverride: boolean;
} => {
  const { filter } = useFilter();
  const override = useSyncExternalStore(
    subscribeVisualEggOverride,
    getVisualEggOverride,
    () => null
  );
  const activeEgg = override ?? resolveActiveVisualEgg(filter);
  const isPreviewOverride = Boolean(override);
  return { activeEgg, isPreviewOverride };
};
