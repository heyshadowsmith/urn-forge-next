const words = (name: string): string[] => name.split(/[^A-Za-z0-9]+/).filter((word) => word !== "");

export const pascal = (name: string): string =>
  words(name)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join("");

export const camel = (name: string): string => {
  const text = pascal(name);
  return `${text.charAt(0).toLowerCase()}${text.slice(1)}`;
};

export interface PartName {
  contract: string;
  namespace: string;
  domain: string;
  section: string;
  name: string;
}

export const partName = (urn: string): PartName => {
  const [, namespace = "", domain = "", section = "", name = ""] = urn.split(":");
  return { contract: `urn:${namespace}:${domain}`, namespace, domain, section, name };
};
