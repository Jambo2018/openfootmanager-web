import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Card, CardBody } from "../components/ui/Card";
import ProjectLinks from "../components/menu/ProjectLinks";

export default function About(): ReactElement {
  const { t } = useTranslation();
  return (
    <main className="min-h-screen bg-gray-100 dark:bg-navy-900 px-4 py-10 text-gray-900 dark:text-white">
      <div className="max-w-xl mx-auto space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded text-primary-800 dark:text-primary-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-600 dark:focus:ring-primary-300 dark:focus:ring-offset-navy-900"
        >
          <ArrowLeft aria-hidden="true" /> {t("menu.mainMenu")}
        </Link>
        <Card accent="primary">
          <CardBody>
            <h1 className="font-heading text-3xl font-bold mb-5">
              {t("settings.about")}
            </h1>
            <ProjectLinks />
          </CardBody>
        </Card>
      </div>
    </main>
  );
}
