export interface PartName {
  contract: string;
  namespace: string;
  domain: string;
  section: string;
  name: string;
}

export const CORE = "urn:urn-smith:core";
export const CORE_RULE = `${CORE}:rule:`;
export const REQUIRED = `${CORE_RULE}required-properties`;
export const CHOICES = `${CORE_RULE}one-of-choices`;
export const FITS_TYPE = `${CORE_RULE}value-fits-type`;
export const PART_URN = /^urn:[a-z0-9-]+:[a-z0-9-]+:(definition|rule|operation):[a-z0-9-]+$/u;

export const nameOf = (urn: string): string => urn.slice(urn.lastIndexOf(":") + 1);

export const partName = (urn: string): PartName => {
  const [, namespace = "", domain = "", section = "", name = ""] = urn.split(":");
  return { contract: `urn:${namespace}:${domain}`, namespace, domain, section, name };
};
