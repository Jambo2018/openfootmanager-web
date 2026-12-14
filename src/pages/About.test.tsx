import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, it, vi } from "vitest";
import About from "./About";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string): string => key,
    i18n: { language: "zh-CN" },
  }),
}));

it("separates Web support from the upstream credit and links to the license", () => {
  render(
    <MemoryRouter>
      <About />
    </MemoryRouter>,
  );
  const repo = "https://github.com/Jambo2018/openfootmanager-web";
  const link = (name: string): HTMLElement =>
    screen.getByRole("link", { name });
  expect(link("menu.reportWeb")).toHaveAttribute(
    "href",
    `${repo}/issues/new/choose`,
  );
  expect(link("menu.website")).toHaveAttribute(
    "href",
    "https://jambo2018.github.io/openfootmanager-web/zh-CN.html",
  );
  expect(link("menu.upstream")).toHaveAttribute(
    "href",
    "https://github.com/openfootmanager/openfootmanager",
  );
  expect(link("menu.license")).toHaveAttribute(
    "href",
    `${repo}/blob/master/LICENSE.md`,
  );
  expect(link("menu.mainMenu")).toHaveAttribute("href", "/");
  for (const anchor of screen.getAllByRole("link")) {
    if (anchor.getAttribute("target") === "_blank")
      expect(anchor).toHaveAttribute("rel", "noopener noreferrer");
  }
  link("menu.mainMenu").focus();
  expect(link("menu.mainMenu")).toHaveFocus();
  fireEvent.click(link("menu.mainMenu"));
});
