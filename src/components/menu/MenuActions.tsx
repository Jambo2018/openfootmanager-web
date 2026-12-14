import {
  FolderOpen,
  Settings,
  PlusCircle,
  ChevronRight,
  Package,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { ReactElement } from "react";
import ProjectLinks from "./ProjectLinks";
interface MenuActionsProps {
  onCreate: () => void;
  onLoad: () => void;
}
export default function MenuActions({
  onCreate,
  onLoad,
}: MenuActionsProps): ReactElement {
  const navigate = useNavigate();
  const { t } = useTranslation();
  return (
    <>
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onCreate}
          className="group flex items-center justify-between w-full p-4 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white rounded-xl transition-all duration-300 shadow-md hover:shadow-lg hover:shadow-primary-500/20"
        >
          <div className="flex items-center gap-3">
            <PlusCircle className="w-6 h-6" />
            <span className="font-heading font-bold text-lg uppercase tracking-wide">
              {t("menu.newGame")}
            </span>
          </div>
          <ChevronRight className="w-5 h-5 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
        </button>

        <button
          type="button"
          onClick={onLoad}
          className="group flex items-center justify-between w-full p-4 bg-white dark:bg-navy-700 hover:bg-gray-50 dark:hover:bg-navy-600 text-gray-800 dark:text-gray-200 rounded-xl transition-all duration-300 border border-gray-200 dark:border-navy-600 hover:border-accent-400 dark:hover:border-accent-400 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <FolderOpen className="w-6 h-6 text-accent-500 dark:text-accent-400" />
            <span className="font-heading font-bold text-lg uppercase tracking-wide">
              {t("menu.loadGame")}
            </span>
          </div>
          <ChevronRight className="w-5 h-5 opacity-0 group-hover:opacity-70 group-hover:translate-x-0.5 transition-all text-accent-500" />
        </button>

        <button
          type="button"
          onClick={() => navigate("/world-editor")}
          className="group flex items-center justify-between w-full p-4 bg-white dark:bg-navy-700 hover:bg-gray-50 dark:hover:bg-navy-600 text-gray-800 dark:text-gray-200 rounded-xl transition-all duration-300 border border-gray-200 dark:border-navy-600 hover:border-accent-400 dark:hover:border-accent-400 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <Package className="w-6 h-6 text-accent-500 dark:text-accent-400" />
            <span className="font-heading font-bold text-lg uppercase tracking-wide">
              {t("menu.worldEditor")}
            </span>
          </div>
          <ChevronRight className="w-5 h-5 opacity-0 group-hover:opacity-70 group-hover:translate-x-0.5 transition-all text-accent-500" />
        </button>

        <button
          type="button"
          onClick={() => navigate("/settings", { state: { from: "/" } })}
          className="group flex items-center justify-between w-full p-4 bg-white dark:bg-navy-700 hover:bg-gray-50 dark:hover:bg-navy-600 text-gray-800 dark:text-gray-200 rounded-xl transition-all duration-300 border border-gray-200 dark:border-navy-600 hover:border-gray-300 dark:hover:border-navy-600 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <Settings className="w-6 h-6 text-gray-400 dark:text-gray-500" />
            <span className="font-heading font-bold text-lg uppercase tracking-wide">
              {t("menu.settings")}
            </span>
          </div>
          <ChevronRight className="w-5 h-5 opacity-0 group-hover:opacity-70 group-hover:translate-x-0.5 transition-all text-gray-400" />
        </button>
      </div>
      <ProjectLinks onAbout={() => navigate("/about")} />
    </>
  );
}
