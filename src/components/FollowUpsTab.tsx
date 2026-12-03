import Page from "@/components/Page";
import PatientFollowUps from "@/components/PatientFollowUps";

/** The encounter tab root: the host passes `{ encounter, patient }`. */
export default function FollowUpsTab(props: {
  encounter: { id: string };
  patient: { id: string };
}) {
  return (
    <Page>
      <PatientFollowUps {...props} />
    </Page>
  );
}
