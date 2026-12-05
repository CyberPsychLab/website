/**
 * DOI helpers shared by the content schema (src/content.config.ts) and the publication list
 * (src/components/PubItem.astro). Kept free of Astro imports so they can be unit-tested.
 */

/** A DOI written as 10.x/…, doi:10.x/…, or http(s)://(dx.)doi.org/10.x/… */
export const DOI_PATTERN = /^(?:doi:\s*|https?:\/\/(?:dx\.)?doi\.org\/)?10\.\d{4,9}\/\S+$/i;

const DOI_PREFIX = /^(?:doi:\s*|https?:\/\/(?:dx\.)?doi\.org\/)/i;

/** "doi:10.1/x", "https://dx.doi.org/10.1/x", " 10.1/x " → "10.1/x". Returns undefined for anything that isn't a DOI. */
export function bareDoi(value: string): string | undefined {
  const v = value.trim();
  return DOI_PATTERN.test(v) ? v.replace(DOI_PREFIX, "") : undefined;
}

export interface PubLinkFields {
  link?: string;
  doi?: string;
  doiUrl?: string;
}

export interface PubLinks {
  /** The DOI to show, e.g. "10.1016/j.jad.2025.120400". */
  doi?: string;
  /** Where the "DOI: …" line links: doiUrl if given, otherwise https://doi.org/<doi>. */
  doiHref?: string;
  /** Where the title and "View" link: link if given, otherwise the DOI's link. */
  href?: string;
}

/**
 * Works out a publication's links. The DOI comes from `doi:`, or else from a `link:` that is a
 * doi.org link (entries written before the `doi:` field existed).
 */
export function pubLinks({ link, doi, doiUrl }: PubLinkFields): PubLinks {
  const shownDoi = (doi && bareDoi(doi)) ?? (link && /^https?:\/\/(?:dx\.)?doi\.org\//i.test(link) ? bareDoi(link) : undefined);
  const doiHref = shownDoi ? (doiUrl ?? `https://doi.org/${shownDoi}`) : undefined;
  return { doi: shownDoi, doiHref, href: link ?? doiHref };
}
