import { lazy } from "react";

import Page from "./components/Page";

// Keep heavy imports out of this module: it loads on every care_fe page load.
const FollowUps = lazy(() => import("./pages/FollowUps"));
const FollowUpsTab = lazy(() => import("./components/FollowUpsTab"));

/**
 * Structural mirror of the host's manifest fields this plugin uses.
 * Plugins are separate builds, so `care_fe` types cannot be imported.
 * Verify against `care_fe/src/pluginTypes.ts`
 * (`routes`, `navItems`, `encounterTabs`).
 */
interface Manifest {
  plugin: string;
  routes: Record<string, (params: Record<string, string>) => React.ReactNode>;
  navItems: { id: string; name: string; url: string }[];
  extends: string[];
  encounterTabs: Record<
    string,
    React.LazyExoticComponent<
      React.FC<{ encounter: { id: string }; patient: { id: string } }>
    >
  >;
}

const manifest: Manifest = {
  plugin: "vg_care_task_fe",
  routes: {
    "/facility/:facilityId/follow-ups": ({ facilityId }) => (
      <Page>
        <FollowUps facilityId={facilityId} />
      </Page>
    ),
  },
  // The host renders a nav name as given, without translating it.
  navItems: [
    {
      id: "vg_care_task_fe.follow_ups",
      name: "Follow-ups",
      url: "follow-ups",
    },
  ],
  extends: [],
  // The host labels the tab with `ENCOUNTER_TAB__<key>`.
  encounterTabs: { vg_followups: FollowUpsTab },
};

export default manifest;
