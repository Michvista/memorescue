import data from "@/data/exchanges.json";

export interface ExchangeGuide {
  id: string;
  name: string;
  domains: string[];
  /** True only when a person has read the exchange's own help page. */
  confirmed: boolean;
  checked_on: string | null;
  official_link: string;
  link_label: string;
  steps: string[];
  fee: string | null;
  waiting_time: string | null;
  good_to_know: string | null;
}

const guides: ExchangeGuide[] = data;

/** Match on the whole domain or a subdomain, so "notbinance.com" never matches. */
export function findGuide(domain: string | undefined): ExchangeGuide | undefined {
  if (!domain) return undefined;
  const host = domain.toLowerCase();
  return guides.find((guide) =>
    guide.domains.some((known) => host === known || host.endsWith(`.${known}`)),
  );
}
