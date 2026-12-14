import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useGameStore } from "../../store/gameStore";
import { resolveBackendError } from "../../utils/backendI18n";
import { prewarmManagerSquadPortraits } from "../../services/portraitService";
import {
  deleteSave,
  getActiveGame,
  listSaves,
  loadSave,
  type SaveEntry,
} from "../../services/saveService";

interface MenuSaves {
  saves: SaveEntry[];
  isLoadingSaves: boolean;
  loadingSaveId: string | null;
  confirmDeleteId: string | null;
  setConfirmDeleteId: (id: string | null) => void;
  handleOpenLoadMenu: () => Promise<void>;
  handleLoadGame: (id: string) => Promise<void>;
  handleDeleteSave: (id: string) => Promise<void>;
}

export function useMenuSaves(open: () => void): MenuSaves {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const setGameActive = useGameStore((state) => state.setGameActive);
  const setGameState = useGameStore((state) => state.setGameState);
  const [saves, setSaves] = useState<SaveEntry[]>([]);
  const [isLoadingSaves, setIsLoadingSaves] = useState(false);
  const [loadingSaveId, setLoadingSaveId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const handleOpenLoadMenu = async (): Promise<void> => {
    open();
    setIsLoadingSaves(true);
    try {
      const dbSaves = await listSaves();
      setSaves(dbSaves);
    } catch (error) {
      console.error("Failed to load saves:", error);
    } finally {
      setIsLoadingSaves(false);
    }
  };

  const handleLoadGame = async (saveId: string): Promise<void> => {
    setLoadingSaveId(saveId);
    try {
      const managerName = await loadSave(saveId);
      const activeGame = await getActiveGame();
      try {
        await prewarmManagerSquadPortraits(activeGame);
      } catch (portraitError) {
        console.warn(
          "Portrait prewarm failed during save load:",
          portraitError,
        );
      }
      setGameState(activeGame);
      setGameActive(true, managerName);
      navigate("/dashboard");
    } catch (error) {
      console.error("Failed to load game:", error);
      setLoadingSaveId(null);
      alert(t("menu.loadGameFailed", { error: resolveBackendError(error) }));
    }
  };

  const handleDeleteSave = async (saveId: string): Promise<void> => {
    try {
      await deleteSave(saveId);
      setSaves((prev) => prev.filter((s) => s.id !== saveId));
      setConfirmDeleteId(null);
    } catch (error) {
      console.error("Failed to delete save:", error);
    }
  };

  return {
    saves,
    isLoadingSaves,
    loadingSaveId,
    confirmDeleteId,
    setConfirmDeleteId,
    handleOpenLoadMenu,
    handleLoadGame,
    handleDeleteSave,
  };
}
