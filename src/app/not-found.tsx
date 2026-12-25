import Link from "next/link";
import { Sheet } from "@/components/Sheet";

export default function NotFound() {
  return (
    <Sheet copy="pink">
      <div className="answer">
        <h1>There is nothing at this address</h1>
        <p className="lede">
          The link may be cut short. Paste the transaction hash again to start over.
        </p>
        <Link className="button" href="/">
          Check a payment
        </Link>
      </div>
    </Sheet>
  );
}
