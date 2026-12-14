import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";
import {
  BookOpen,
  CircleHelp,
  CodeXml,
  Globe,
  Info,
  Scale,
} from "lucide-react";
import { formatAppVersion } from "../../lib/appVersion";
import { Button } from "../ui/Button";

const repo = "https://github.com/Jambo2018/openfootmanager-web";
const site = "https://jambo2018.github.io/openfootmanager-web/";
const upstream = "https://github.com/openfootmanager/openfootmanager";
const focus =
  "rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-600 dark:focus:ring-primary-300 dark:focus:ring-offset-navy-800";
interface ProjectLinksProps {
  onAbout?: () => void;
}

export default function ProjectLinks({
  onAbout,
}: ProjectLinksProps): ReactElement {
  const { t, i18n } = useTranslation();
  const links = [
    {
      href: `${repo}/issues/new/choose`,
      label: t("menu.reportWeb"),
      Icon: CircleHelp,
    },
    {
      href: i18n.language === "zh-CN" ? `${site}zh-CN.html` : site,
      label: t("menu.website"),
      Icon: Globe,
    },
    { href: repo, label: t("menu.openGithub"), Icon: CodeXml },
  ];
  if (!onAbout) {
    links.push(
      { href: upstream, label: t("menu.upstream"), Icon: BookOpen },
      {
        href: `${repo}/blob/master/LICENSE.md`,
        label: t("menu.license"),
        Icon: Scale,
      },
    );
  }
  return (
    <div className="space-y-4 text-sm text-gray-700 dark:text-gray-200">
      {!onAbout && (
        <>
          <p className="font-heading font-bold text-lg">
            {t("app.name")} · {formatAppVersion()}
          </p>
          <p>{t("app.publisher")}</p>
          <p>{t("menu.credits")}</p>
          <p className="rounded-lg bg-primary-50 p-3 text-primary-900 dark:bg-navy-900 dark:text-primary-200">
            {t("menu.support")}
          </p>
        </>
      )}
      <div
        className={
          onAbout
            ? "mt-5 flex flex-wrap items-center justify-center gap-2"
            : "flex flex-wrap gap-3"
        }
      >
        {links.map(({ href, label, Icon }) => (
          <a
            key={href}
            href={href}
            aria-label={label}
            title={label}
            target="_blank"
            rel="noopener noreferrer"
            className={`${focus} inline-flex items-center gap-2 p-2 text-primary-800 dark:text-primary-300 hover:underline`}
          >
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            {(!onAbout || href.endsWith("/choose")) && label}
          </a>
        ))}
        {onAbout && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onAbout}
            icon={<Info aria-hidden="true" />}
          >
            {t("settings.about")}
          </Button>
        )}
      </div>
    </div>
  );
}
