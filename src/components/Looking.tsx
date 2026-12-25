import { Page } from "./Page";
import { Parcel } from "./Parcel";

/** Shown while a page waits on the Stellar network. */
export function Looking({ what }: { what: string }) {
  return (
    <Page>
      <div className="looking" role="status">
        <Parcel label={{ kind: "blank" }} />
        <p>{what}</p>
      </div>
    </Page>
  );
}
