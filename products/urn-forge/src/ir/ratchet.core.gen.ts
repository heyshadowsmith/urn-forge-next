import type { RatchetCurrentSections, RatchetSnapshot } from "./ratchet.gen.ts";

/**
 * Returns the name of each section of current-sections whose canonical JSON differs from the same section of the snapshot, or that the snapshot lacks, in the order of current-sections.
 *
 * @domainIntent Finds every locked section that changed, whatever the key order or the size of its integers.
 * @see urn:domain:urnforge:ratchet:derivation:find-changed-sections
 */
export type FindChangedSections = (currentSections: RatchetCurrentSections, snapshot: RatchetSnapshot) => readonly unknown[];
