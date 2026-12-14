import { useMenuSaves } from "../components/menu/useMenuSaves";
import { getActiveGame } from "../services/saveService";
import MenuActions from "../components/menu/MenuActions";
import {
  defaultCareerStartYear,
  parseCareerStartYear,
  MIN_CAREER_START_YEAR,
  initialHistoryDepthYears,
  GENERATED_HISTORY_DEPTH_STORAGE_KEY,
  buildStartupOptions,
  dobValidationMessage,
  deferFocusToNextPaint,
  focusFirstCreateManagerError,
  validateManager,
} from "../components/menu/careerForm";
import { Suspense, lazy, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useGameStore } from "../store/gameStore";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import type { CreateManagerFormData } from "../components/menu/CreateManagerForm";
import type {
  PackageInfo,
  PackageIssue,
} from "../components/menu/WorldSelect";
import type { ManagerProfile } from "../components/menu/types";
import { applyExtraTranslations } from "../lib/extraTranslations";
import { formatAppVersion } from "../lib/appVersion";
import { resolveBackendError } from "../utils/backendI18n";
import { startNewGame } from "../services/newGameService";
import {
  deleteManagerProfile,
  getManagerProfiles,
  saveManagerProfile,
  touchManagerProfile,
  updateManagerProfile,
} from "../services/profileService";
import {
  installPackage,
  listInstalledPackages,
  selectOfmPackageFile,
  uninstallPackage,
} from "../services/packageService";

const CreateManagerForm = lazy(
  () => import("../components/menu/CreateManagerForm"),
);
const ProfileSaveConfirm = lazy(
  () => import("../components/menu/ProfileSaveConfirm"),
);
const SavesList = lazy(() => import("../components/menu/SavesList"));
const PackageBuildStep = lazy(() => import("../components/menu/PackageBuildStep"));
const GenerationStep = lazy(() => import("../components/menu/WorldSelect"));

function MenuPanelFallback() {
  return (
    <div className="flex min-h-64 items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
    </div>
  );
}

export default function MainMenu() {
  const navigate = useNavigate();
  const setGameActive = useGameStore((state) => state.setGameActive);
  const setGameState = useGameStore((state) => state.setGameState);
  const { t } = useTranslation();

  const [menuState, setMenuState] = useState<"main" | "create" | "packages" | "generation" | "load">("main");
  const [showProfileConfirm, setShowProfileConfirm] = useState(false);
  const {
    saves, isLoadingSaves, loadingSaveId, confirmDeleteId, setConfirmDeleteId,
    handleOpenLoadMenu, handleLoadGame, handleDeleteSave,
  } = useMenuSaves(() => setMenuState("load"));
  const [isStarting, setIsStarting] = useState(false);

  const [profiles, setProfiles] = useState<ManagerProfile[]>([]);
  const [loadedProfile, setLoadedProfile] = useState<ManagerProfile | null>(null);

  const [formData, setFormData] = useState<CreateManagerFormData>({
    firstName: "",
    lastName: "",
    dob: "",
    startYear: defaultCareerStartYear(),
    startPhase: "seasonStart",
    nationality: "",
  });
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof CreateManagerFormData, string>>
  >({});

  // Installed packages state
  const [installedPackages, setInstalledPackages] = useState<PackageInfo[]>([]);
  const [activePackageIds, setActivePackageIds] = useState<string[]>([]);
  const [isInstallingPackage, setIsInstallingPackage] = useState(false);
  const [packageStackErrors, setPackageStackErrors] = useState<PackageIssue[]>([]);
  const [historyDepthYears, setHistoryDepthYears] = useState(
    initialHistoryDepthYears,
  );

  useEffect(() => {
    window.localStorage.setItem(
      GENERATED_HISTORY_DEPTH_STORAGE_KEY,
      String(historyDepthYears),
    );
  }, [historyDepthYears]);

  useEffect(() => {
    getManagerProfiles()
      .then((p) => setProfiles(p ?? []))
      .catch((error) => console.error("Failed to load manager profiles:", error));
  }, []);

  // Check if a game is already active (e.g. loaded by MCP --mcp-auto-start before frontend mounted)
  useEffect(() => {
    getActiveGame()
      .then((state) => {
        const mgrName = `${state.manager.first_name} ${state.manager.last_name}`;
        applyExtraTranslations(state.extra_translations);
        setGameState(state);
        setGameActive(true, mgrName);
        navigate("/dashboard");
      })
      .catch(() => {
        // No active game — stay on menu
      });
  }, [setGameState, setGameActive, navigate]);

  /** Same messages as `validateForm` for DOB, so the age rule surfaces as the user edits. */
  const dobLiveRuleMessage = dobValidationMessage(formData, historyDepthYears, t);
  const dobDisplayedError = formErrors.dob || dobLiveRuleMessage;

  const updateFormField = (field: keyof CreateManagerFormData, value: string) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const clearFormError = (field: keyof CreateManagerFormData) => {
    setFormErrors((previous) => ({
      ...previous,
      [field]: "",
    }));
  };

  const validateForm = (): { ok: boolean; errors: typeof formErrors } => {
    const errors = validateManager(formData, historyDepthYears, t);
    setFormErrors(errors);
    return { ok: Object.keys(errors).length === 0, errors };
  };

  const handleGoToWorldSelect = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateForm();
    if (!validation.ok) {
      deferFocusToNextPaint(() => focusFirstCreateManagerError(validation.errors));
      return;
    }
    if (loadedProfile && formDiffersFromProfile(formData, loadedProfile)) {
      setShowProfileConfirm(true);
      return;
    }
    void autoSaveProfile();
    proceedToPackages();
  };


  const loadInstalledPackages = async () => {
    try {
      const pkgs = await listInstalledPackages();
      // Treat an empty response as an empty catalog so downstream filters stay safe.
      setInstalledPackages(pkgs ?? []);
    } catch (err) {
      console.error("Failed to list packages:", err);
    }
  };

  useEffect(() => {
    if (menuState === "packages") {
      void loadInstalledPackages();
    }
  }, [menuState]);

  const handleInstallPackage = async () => {
    const selected = await selectOfmPackageFile();
    if (!selected) return;
    setIsInstallingPackage(true);
    try {
      await installPackage(selected);
      await loadInstalledPackages();
    } catch (err) {
      console.error("Failed to install package:", err);
      alert(resolveBackendError(err));
    } finally {
      setIsInstallingPackage(false);
    }
  };

  const handleUninstallPackage = async (id: string) => {
    try {
      await uninstallPackage(id);
      setInstalledPackages((prev) => prev.filter((p) => p.id !== id));
      setActivePackageIds((prev) => prev.filter((pid) => pid !== id));
      setPackageStackErrors([]);
    } catch (err) {
      console.error("Failed to uninstall package:", err);
      alert(resolveBackendError(err));
    }
  };

  const handleTogglePackage = (id: string) => {
    setActivePackageIds((prev) =>
      prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id],
    );
    setPackageStackErrors([]);
  };

  const handleStartGame = async () => {
    const startupOptions = buildStartupOptions(formData, historyDepthYears);
    if (!startupOptions) {
      const validation = validateForm();
      setMenuState("create");
      deferFocusToNextPaint(() =>
        focusFirstCreateManagerError(validation.errors),
      );
      return;
    }

    setIsStarting(true);
    try {
      const game = await startNewGame({
        firstName: formData.firstName,
        lastName: formData.lastName,
        dob: formData.dob,
        nationality: formData.nationality,
        startupOptions,
        packageIds: activePackageIds.length > 0 ? activePackageIds : undefined,
      });
      applyExtraTranslations(game.extra_translations);
      setGameState(game);
      navigate("/select-team");
    } catch (error) {
      console.error("Failed to start game:", error);
      alert(
        t("menu.failedStartGame", {
          error: resolveBackendError(error),
        }),
      );
    } finally {
      setIsStarting(false);
    }
  };

  const handleSelectProfile = (profile: ManagerProfile) => {
    setFormData((prev) => ({
      ...prev,
      firstName: profile.first_name,
      lastName: profile.last_name,
      dob: profile.date_of_birth,
      nationality: profile.nationality,
    }));
    setFormErrors({});
    setLoadedProfile(profile);
    void touchManagerProfile(profile.id);
  };

  const formDiffersFromProfile = (form: CreateManagerFormData, profile: ManagerProfile) =>
    form.firstName !== profile.first_name ||
    form.lastName !== profile.last_name ||
    form.dob !== profile.date_of_birth ||
    form.nationality !== profile.nationality;

  const proceedToPackages = () => {
    setShowProfileConfirm(false);
    setMenuState("packages");
  };

  const handleUpdateProfile = async () => {
    if (!loadedProfile) return;
    try {
      const updated = await updateManagerProfile(loadedProfile.id, {
        firstName: formData.firstName,
        lastName: formData.lastName,
        dob: formData.dob,
        nationality: formData.nationality,
      });
      if (updated) {
        setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        setLoadedProfile(updated);
      }
    } catch (error) {
      console.error("Failed to update manager profile:", error);
    }
    proceedToPackages();
  };

  const handleSaveAsNewProfile = () => {
    void autoSaveProfile(true);
    setLoadedProfile(null);
    proceedToPackages();
  };

  const handleDeleteProfile = async (id: string) => {
    try {
      await deleteManagerProfile(id);
      setProfiles((prev) => prev.filter((p) => p.id !== id));
      if (loadedProfile?.id === id) setLoadedProfile(null);
    } catch (error) {
      console.error("Failed to delete manager profile:", error);
    }
  };

  const autoSaveProfile = async (forceNew = false) => {
    try {
      const saved = await saveManagerProfile({
        firstName: formData.firstName,
        lastName: formData.lastName,
        dob: formData.dob,
        nationality: formData.nationality,
        force: forceNew || undefined,
      });
      setProfiles((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        const next =
          !forceNew && exists
            ? prev.map((p) => (p.id === saved.id ? saved : p))
            : [...prev, saved];
        return next.sort((a, b) => {
          const aDate = a.last_used_at ?? a.created_at;
          const bDate = b.last_used_at ?? b.created_at;
          return bDate.localeCompare(aDate);
        });
      });
    } catch (error) {
      console.error("Failed to auto-save manager profile:", error);
    }
  };

  return (
    <div className="min-h-screen px-3 py-20 flex items-center justify-center bg-gray-100 dark:bg-navy-900 transition-colors duration-500 relative overflow-x-hidden">
      {/* Background gradient accents */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-500/10 dark:bg-primary-500/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-accent-400/10 dark:bg-accent-400/5 rounded-full blur-3xl" />
      </div>

      {/* Theme Toggle */}
      <ThemeToggle className="absolute top-6 right-6 z-20" />

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-md">
        {/* Top accent bar */}
        <div className="h-1.5 bg-gradient-to-r from-primary-500 via-accent-400 to-primary-500 rounded-t-2xl" />

        <div className="bg-white dark:bg-navy-800 p-8 rounded-b-2xl shadow-xl dark:shadow-2xl border border-gray-200 dark:border-navy-600 border-t-0 transition-all duration-500">
          <header className="text-center">
            <img src="/openfootlogo.svg" alt="" className="mx-auto size-20" />
            <h1 className="mt-3 font-heading font-bold text-3xl text-gray-900 dark:text-white">
              {t("app.name")}
            </h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{t("app.publisher")}</p>
          </header>

          <div className="border-t border-gray-200 dark:border-navy-600 my-6" />

          {/* Main Menu */}
          {menuState === "main" && (
            <MenuActions onCreate={() => setMenuState("create")} onLoad={handleOpenLoadMenu} />
          )}

          {/* Step 1: Create Manager Form */}
          {menuState === "create" && (
            <Suspense fallback={<MenuPanelFallback />}>
              <CreateManagerForm
                formData={formData}
                formErrors={formErrors}
                dobError={dobDisplayedError}
                profiles={profiles}
                selectedProfileId={loadedProfile?.id}
                onChange={updateFormField}
                onClearError={clearFormError}
                onClose={() => {
                  setMenuState("main");
                  setFormErrors({});
                  setLoadedProfile(null);
                }}
                onSelectProfile={handleSelectProfile}
                onDeleteProfile={handleDeleteProfile}
                onSubmit={handleGoToWorldSelect}
              />
            </Suspense>
          )}

          {/* Profile save confirmation modal */}
          {showProfileConfirm && loadedProfile && (
            <Suspense fallback={null}>
              <ProfileSaveConfirm
                loadedProfile={loadedProfile}
                onUpdate={() => { void handleUpdateProfile(); }}
                onSaveNew={() => { void handleSaveAsNewProfile(); }}
                onSkip={proceedToPackages}
                onClose={() => setShowProfileConfirm(false)}
              />
            </Suspense>
          )}

          {/* Step 2a: Build Your World (package selection) */}
          {menuState === "packages" && (
            <Suspense fallback={<MenuPanelFallback />}>
              <PackageBuildStep
                installedPackages={installedPackages}
                activePackageIds={activePackageIds}
                isInstallingPackage={isInstallingPackage}
                packageStackErrors={packageStackErrors}
                onTogglePackage={handleTogglePackage}
                onInstallPackage={handleInstallPackage}
                onUninstallPackage={handleUninstallPackage}
                onNext={() => setMenuState("generation")}
                onBack={() => setMenuState("create")}
                onClose={() => setMenuState("main")}
              />
            </Suspense>
          )}

          {/* Step 2b: Generation & Completion */}
          {menuState === "generation" && (
            <Suspense fallback={<MenuPanelFallback />}>
              <GenerationStep
                isStarting={isStarting}
                startYear={parseCareerStartYear(formData.startYear) ?? MIN_CAREER_START_YEAR}
                startPhase={formData.startPhase}
                historyDepthYears={historyDepthYears}
                onChangeHistoryDepthYears={setHistoryDepthYears}
                onStart={handleStartGame}
                onBack={() => setMenuState("packages")}
                onClose={() => setMenuState("main")}
                activePackages={installedPackages.filter((p) => activePackageIds.includes(p.id))}
              />
            </Suspense>
          )}

          {/* Load Game List */}
          {menuState === "load" && (
            <Suspense fallback={<MenuPanelFallback />}>
              <SavesList
                loadingSaveId={loadingSaveId}
                saves={saves}
                isLoading={isLoadingSaves}
                confirmDeleteId={confirmDeleteId}
                onLoad={handleLoadGame}
                onDelete={handleDeleteSave}
                onConfirmDelete={setConfirmDeleteId}
                onClose={() => setMenuState("main")}
              />
            </Suspense>
          )}

          {/* Package Editor */}

        </div>
      </div>

      {/* Version */}
      <div className="absolute bottom-4 right-4 text-gray-600 dark:text-gray-300 text-xs font-heading uppercase tracking-widest transition-colors">
        {formatAppVersion()}
      </div>
    </div>
  );
}
