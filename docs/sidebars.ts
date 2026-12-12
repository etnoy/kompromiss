import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";

const sidebars: SidebarsConfig = {
  guides: [
    "index",
    {
      type: "category",
      label: "Installation",
      collapsed: false,
      items: [
        "install/requirements",
        "install/installation",
        "install/room-sensor-input",
      ],
    },
    {
      type: "category",
      label: "Usage",
      collapsed: false,
      items: [
        "usage/how-it-works",
        "usage/panel",
        "usage/dashboard",
        "usage/diagnostics",
      ],
    },
    {
      type: "category",
      label: "Reference",
      items: ["reference/model"],
    },
    {
      type: "category",
      label: "Development",
      items: [
        "development/index",
        "development/frontend",
        "development/docs-site",
      ],
    },
  ],
};

export default sidebars;
