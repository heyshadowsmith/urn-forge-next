import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.generated.ts";
import { implementation } from "./contract-checking.implementation.ts";

/**
 * No part reaches itself through other parts
 *
 * @intent Refuses a definition, a rule or an operation that depends on itself
 * @see urn:urn-smith:contract-checking:rule:acyclic-parts
 */
export const acyclicPartsRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:acyclic-parts",
  severity: "error",
  message: ["Must not reach the part itself through other parts"],
  fix: ["Break the chain of parts that leads back to the part"],
};

/**
 * No contract uses itself through the contracts it uses
 *
 * @intent Keeps the contracts of a set in an order that builds
 * @see urn:urn-smith:contract-checking:rule:acyclic-uses
 */
export const acyclicUsesRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:acyclic-uses",
  severity: "error",
  message: ["Must not use a contract that uses this contract in turn"],
  fix: ["Remove one entry of uses from the chain"],
};

/**
 * Each rule is used only at a place that its applies-to lists and that its check can read
 *
 * @intent Keeps a rule from checking a value its check cannot read
 * @see urn:urn-smith:contract-checking:rule:listed-place
 */
export const listedPlaceRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:listed-place",
  severity: "error",
  message: ["Must use the rule only at a place that its applies-to lists and that its check can read"],
  fix: ["Use the rule at another place, or add the place to its applies-to"],
};

/**
 * Each map and list is written in block style
 *
 * @intent Keeps a contract easy to read and to compare line by line
 * @see urn:urn-smith:contract-checking:rule:block-style
 */
export const blockStyleRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:block-style",
  severity: "error",
  message: ["Must be written in block style, one entry on each line, and none when empty"],
  fix: ["Write one entry on each line, and none for an empty map or list"],
};

/**
 * Each node of a body is a call, a path, a literal, a let or a function, each a map of one entry
 *
 * @intent Gives each node of a body one meaning
 * @see urn:urn-smith:contract-checking:rule:body-form
 */
export const bodyFormRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:body-form",
  severity: "error",
  message: ["Must be a call, a path, a literal, a let or a function, each a map of one entry"],
  fix: ["Write the node as a call, a path, a literal, a let or a function"],
};

/**
 * An operation with a body has exactly one output, named result, with the guard always
 *
 * @intent Lets a compiled body fill the one output of its operation
 * @see urn:urn-smith:contract-checking:rule:body-gives-result
 */
export const bodyGivesResultRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:body-gives-result",
  severity: "error",
  message: ["An operation with a body must have exactly one output, named result, with the guard always"],
  fix: ["Give the operation one output named result with the guard always, or leave its body none and write it in the implementation"],
};

/**
 * Each path starts at input or at a name that an enclosing let or function binds, and each bound name is new
 *
 * @intent Makes each name of a body mean one value
 * @see urn:urn-smith:contract-checking:rule:bound-name
 */
export const boundNameRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:bound-name",
  severity: "error",
  message: ["Must start at input or at a name that an enclosing let or function binds, and bind only new names"],
  fix: ["Start the path at input or at a bound name, and give each bound name a new name"],
};

/**
 * Each lower bound of a measure is at most its upper bound, and below it when either is exclusive
 *
 * @intent Refuses a range that no value can be in
 * @see urn:urn-smith:contract-checking:rule:bounds-in-order
 */
export const boundsInOrderRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:bounds-in-order",
  severity: "error",
  message: ["Must have each lower bound at most its upper bound, and below it when either is exclusive"],
  fix: ["Lower the lower bound or raise the upper bound"],
};

/**
 * Each call gives each required property of the input of its operation, and only properties of that input
 *
 * @intent Calls each operation with the input it declares
 * @see urn:urn-smith:contract-checking:rule:call-arguments
 */
export const callArgumentsRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:call-arguments",
  severity: "error",
  message: ["Must give each required property of the input, and only properties of the input"],
  fix: ["Give each required property of the input, and remove the others"],
};

/**
 * Each contract file is named after its domain, with the suffix .contract.yaml
 *
 * @intent Lets a reader find a contract by its name
 * @see urn:urn-smith:contract-checking:rule:contract-file-name
 */
export const contractFileNameRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:contract-file-name",
  severity: "error",
  message: ["Must be named after the domain of the contract, with the suffix .contract.yaml"],
  fix: ["Rename the file to the domain of the contract followed by .contract.yaml"],
};

/**
 * No contract names a part that its contract marks deprecated
 *
 * @intent Warns each contract that still names a part on its way out
 * @see urn:urn-smith:contract-checking:rule:deprecated-part
 */
export const deprecatedPartRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:deprecated-part",
  severity: "warning",
  message: ["Must not name a part that its contract marks deprecated"],
  fix: ["Name the part that replaces it"],
};

/**
 * Each variant of a union without a tag has a JSON type that no other variant has
 *
 * @intent Lets a reader tell the variants of a union apart
 * @see urn:urn-smith:contract-checking:rule:distinct-variants
 */
export const distinctVariantsRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:distinct-variants",
  severity: "error",
  message: ["Must have a JSON type that no other variant has, or the union needs a tag"],
  fix: ["Give the union a tag, or change the variant"],
};

/**
 * The domain of each contract is the name of its file
 *
 * @intent Keeps the name of a file and the URN of its contract the same
 * @see urn:urn-smith:contract-checking:rule:domain-matches-file
 */
export const domainMatchesFileRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:domain-matches-file",
  severity: "error",
  message: ["Must be the name of the file"],
  fix: ["Rename the domain or the file so that they match"],
};

/**
 * Each definition has a finite value
 *
 * @intent Refuses a definition that no value can have
 * @see urn:urn-smith:contract-checking:rule:finite-definition
 */
export const finiteDefinitionRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:finite-definition",
  severity: "error",
  message: ["Must have a finite value: a list, a map, an optional property or another variant must end each chain back to it"],
  fix: ["Make a list, a map, an optional property or another variant end the chain"],
};

/**
 * No domain has the name of a file that build ships, such as case-folding
 *
 * @intent Keeps build from writing the file of a domain over a file that it ships
 * @see urn:urn-smith:contract-checking:rule:free-domain-name
 */
export const freeDomainNameRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:free-domain-name",
  severity: "error",
  message: ["Must not be the name of a file that build ships, such as case-folding"],
  fix: ["Rename the domain"],
};

/**
 * Each name that a contract gives in the generated file is free, so no other part, no used domain and no word of the language has it
 *
 * @intent Keeps each generated file one that loads and type-checks
 * @see urn:urn-smith:contract-checking:rule:free-generated-name
 */
export const freeGeneratedNameRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:free-generated-name",
  severity: "error",
  message: ["Must not give a generated name that another part, a used domain, the language or the generated file already has"],
  fix: ["Rename the part"],
};

/**
 * The text does not hold constructor, prototype or __proto__
 *
 * @intent Keeps a contract from naming what an implementation cannot use
 * @see urn:urn-smith:contract-checking:rule:free-key
 */
export const freeKeyRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:free-key",
  severity: "error",
  message: ["Must not hold constructor, prototype or __proto__"],
  fix: ["Choose another word"],
};

/**
 * A body reads an optional property only after a has guard, and a variant only after a variant guard
 *
 * @intent Keeps a body from reading a value that may not be there
 * @see urn:urn-smith:contract-checking:rule:guarded-read
 */
export const guardedReadRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:guarded-read",
  severity: "error",
  message: ["Must read an optional property only after a has guard, and a variant only after a variant guard"],
  fix: ["Guard the read with has or with variant"],
};

/**
 * The guards of the outputs are in order: always for a single output, and otherwise a body for each output but the last, which has otherwise
 *
 * @intent Makes exactly one output apply to each input
 * @see urn:urn-smith:contract-checking:rule:guards-in-order
 */
export const guardsInOrderRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:guards-in-order",
  severity: "error",
  message: ["A single output has the guard always; with more, each has a body and only the last has otherwise"],
  fix: ["Give each output but the last a body as its guard, and the last one otherwise"],
};

/**
 * Each definition with identifies names a contract in uses that has a definition with an identifier
 *
 * @intent Ties an identifier to the contract that owns it
 * @see urn:urn-smith:contract-checking:rule:identified-contract
 */
export const identifiedContractRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:identified-contract",
  severity: "error",
  message: ["Must name a contract in uses that has a definition with an identifier"],
  fix: ["Name a contract in uses that has a definition with an identifier"],
};

/**
 * The identifier of an object is a required property that is a string or a decimal
 *
 * @intent Gives each value of an object one key that names it
 * @see urn:urn-smith:contract-checking:rule:identifier-property
 */
export const identifierPropertyRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:identifier-property",
  severity: "error",
  message: ["Must name a required property of the object that is a string or a decimal"],
  fix: ["Name a required property of the object that is a string or a decimal"],
};

/**
 * Each name in a type is a kind, a type parameter of this part, or a part that exists
 *
 * @intent Refuses a name that names nothing
 * @see urn:urn-smith:contract-checking:rule:known-part
 */
export const knownPartRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:known-part",
  severity: "error",
  message: ["Must name a kind, a type parameter of this part, or a part of this contract that exists"],
  fix: ["Name a kind, a type parameter or a part that exists"],
};

/**
 * Each name of a path after its root is a property of the value that it reads
 *
 * @intent Refuses a path that reads nothing
 * @see urn:urn-smith:contract-checking:rule:known-property
 */
export const knownPropertyRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:known-property",
  severity: "error",
  message: ["Must name a property of the value that the path reads"],
  fix: ["Name a property of the value"],
};

/**
 * Each part URN of another contract names a contract that uses lists
 *
 * @intent Pins each contract whose parts this contract names
 * @see urn:urn-smith:contract-checking:rule:listed-contract
 */
export const listedContractRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:listed-contract",
  severity: "error",
  message: ["Must list the contract in uses with its version"],
  fix: ["Add the contract to uses with its version"],
};

/**
 * Each path that the command gets is a file or a folder that it can read
 *
 * @intent Tells the person which path the command could not read
 * @see urn:urn-smith:contract-checking:rule:readable-path
 */
export const readablePathRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:readable-path",
  severity: "error",
  message: ["Must be a file or folder that can be read"],
  fix: ["Give the path of a contract file or of a folder"],
};

/**
 * Each contract in uses is a file of the set
 *
 * @intent Lets the check read each contract that this contract names
 * @see urn:urn-smith:contract-checking:rule:loaded-contract
 */
export const loadedContractRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:loaded-contract",
  severity: "error",
  message: ["Must give the file of each contract in uses with the contract"],
  fix: ["Give the file of the contract with the set"],
};

/**
 * The failure message and the fix of a rule name in braces only parameters of the rule
 *
 * @intent Fills each name in braces from the rule use
 * @see urn:urn-smith:contract-checking:rule:message-parameters
 */
export const messageParametersRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:message-parameters",
  severity: "error",
  message: ["Must name in braces only parameters of the rule"],
  fix: ["Remove each name in braces that is not a parameter of the rule"],
};

/**
 * Each contract in uses is another contract whose parts this contract names
 *
 * @intent Keeps uses free of contracts that nothing names
 * @see urn:urn-smith:contract-checking:rule:named-contract
 */
export const namedContractRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:named-contract",
  severity: "error",
  message: ["Must be another contract whose parts this contract names"],
  fix: ["Remove the entry from uses"],
};

/**
 * The part name is not a kind or a reserved word
 *
 * @intent Keeps the URN of a part from reading as a word of the language
 * @see urn:urn-smith:contract-checking:rule:not-reserved
 */
export const notReservedRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:not-reserved",
  severity: "error",
  message: ["Must not be a kind or one of none, always, otherwise, function and any"],
  fix: ["Choose another name for the part"],
};

/**
 * A place uses at most one lower and one upper bound of each measure
 *
 * @intent Keeps two bounds on one side from disagreeing
 * @see urn:urn-smith:contract-checking:rule:one-bound-per-side
 */
export const oneBoundPerSideRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:one-bound-per-side",
  severity: "error",
  message: ["Must have at most one lower and one upper bound for each measure"],
  fix: ["Keep one bound on each side and remove the others"],
};

/**
 * The map has exactly one entry
 *
 * @intent Keeps a map that names one thing from naming two
 * @see urn:urn-smith:contract-checking:rule:one-entry
 */
export const oneEntryRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:one-entry",
  severity: "error",
  message: ["Must be one name with its value"],
  fix: ["Keep one entry and remove the others"],
};

/**
 * Each contract has only one file in the set
 *
 * @intent Gives each URN one contract
 * @see urn:urn-smith:contract-checking:rule:one-file-per-contract
 */
export const oneFilePerContractRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:one-file-per-contract",
  severity: "error",
  message: ["Must be the only file of the contract in the set"],
  fix: ["Remove the other file of the contract"],
};

/**
 * Only the core holds a rule with no check and no places
 *
 * @intent Keeps the rules that the parse enforces in the core, so each other rule has a check that a scenario can grade
 * @see urn:urn-smith:contract-checking:rule:parse-rule-in-core
 */
export const parseRuleInCoreRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:parse-rule-in-core",
  severity: "error",
  message: ["Must have a check and places, since only the core holds rules that the parse enforces"],
  fix: ["Name the operation that checks the rule and the places where it applies"],
};

/**
 * Each contract in uses pins the version of that contract in the set
 *
 * @intent Builds each contract against the version that it names
 * @see urn:urn-smith:contract-checking:rule:pinned-version
 */
export const pinnedVersionRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:pinned-version",
  severity: "error",
  message: ["Must pin the version of the contract that is given"],
  fix: ["Pin the version of the contract in the set"],
};

/**
 * Each number is written in its shortest plain form
 *
 * @intent Reads each number exactly, the same way in every target
 * @see urn:urn-smith:contract-checking:rule:plain-decimal
 */
export const plainDecimalRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:plain-decimal",
  severity: "error",
  message: ["Must be digits with an optional minus and fraction, in the shortest form, with at most 100000 digits"],
  fix: ["Write the number with digits, an optional minus and fraction, and no extra zeros"],
};

/**
 * Each part URN names a part of the section that its place needs
 *
 * @intent Refuses a rule where a definition belongs, and the like
 * @see urn:urn-smith:contract-checking:rule:right-section
 */
export const rightSectionRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:right-section",
  severity: "error",
  message: ["Must name a part of the section that this place needs"],
  fix: ["Name a definition, a rule or an operation, as the place needs"],
};

/**
 * Each rule use gives each parameter that the check of its rule needs, with a value of its type, and no other
 *
 * @intent Gives each check the values it needs
 * @see urn:urn-smith:contract-checking:rule:rule-arguments
 */
export const ruleArgumentsRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:rule-arguments",
  severity: "error",
  message: ["Must give each parameter that the check of the rule needs, with a value of its type, and no other"],
  fix: ["Give each parameter that the check needs, and remove the others"],
};

/**
 * A definition of the kind map has what that kind needs, and no other definition has it
 *
 * @intent Keeps the parts of a map on a map only
 * @see urn:urn-smith:contract-checking:rule:structure-of-a-map
 */
export const structureOfAMapRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:structure-of-a-map",
  severity: "error",
  message: ["A map needs keys and values, and only a map has keys or values"],
  fix: ["Give a map keys and values, and remove them from any other kind"],
};

/**
 * A definition of the kind union has what that kind needs, and no other definition has it
 *
 * @intent Keeps the parts of a union on a union only
 * @see urn:urn-smith:contract-checking:rule:structure-of-a-union
 */
export const structureOfAUnionRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:structure-of-a-union",
  severity: "error",
  message: ["A union needs variants, and only a union has variants or a tag"],
  fix: ["Give a union variants, and remove variants and tag from any other kind"],
};

/**
 * A definition of the kind array has what that kind needs, and no other definition has it
 *
 * @intent Keeps the parts of a array on a array only
 * @see urn:urn-smith:contract-checking:rule:structure-of-an-array
 */
export const structureOfAnArrayRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:structure-of-an-array",
  severity: "error",
  message: ["An array needs items, and only an array has items"],
  fix: ["Give an array items, and remove items from any other kind"],
};

/**
 * A definition of the kind object has what that kind needs, and no other definition has it
 *
 * @intent Keeps the parts of a object on a object only
 * @see urn:urn-smith:contract-checking:rule:structure-of-an-object
 */
export const structureOfAnObjectRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:structure-of-an-object",
  severity: "error",
  message: ["An object needs properties, and only an object has properties or an identifier"],
  fix: ["Give an object properties, and remove properties and identifier from any other kind"],
};

/**
 * Each variant of a tagged union is an object that does not have the tag as a property
 *
 * @intent Lets the tag name the variant of each value
 * @see urn:urn-smith:contract-checking:rule:tagged-variants
 */
export const taggedVariantsRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:tagged-variants",
  severity: "error",
  message: ["Must be an object that does not have the tag as a property"],
  fix: ["Make the variant an object without the tag"],
};

/**
 * Each type application gives each type parameter of its definition once, and no other
 *
 * @intent Fills in every type parameter of a definition
 * @see urn:urn-smith:contract-checking:rule:type-arguments-match
 */
export const typeArgumentsMatchRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:type-arguments-match",
  severity: "error",
  message: ["Must give each type parameter of the definition once, and no other"],
  fix: ["Give each type parameter once, and remove the others"],
};

/**
 * Each value of a body has the type that its place needs
 *
 * @intent Keeps a body from giving a value of the wrong type
 * @see urn:urn-smith:contract-checking:rule:type-match
 */
export const typeMatchRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:type-match",
  severity: "error",
  message: ["Must have the type that this place needs"],
  fix: ["Give a value of the type that the place needs"],
};

/**
 * No two contracts of the set have the same domain
 *
 * @intent Keeps build from writing the files of two contracts to the same names
 * @see urn:urn-smith:contract-checking:rule:unique-domain
 */
export const uniqueDomainRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:unique-domain",
  severity: "error",
  message: ["Must be a domain that no other contract of the set has"],
  fix: ["Rename the domain of one of the two contracts"],
};

/**
 * The owner of a contract, such as acme
 *
 * @intent Keeps the URNs of two owners apart
 * @see urn:urn-smith:contract-checking:definition:namespace
 */
export type Namespace = string & v.Brand<"urn:urn-smith:contract-checking:definition:namespace">;

/**
 * The owner of a contract, such as acme
 *
 * @intent Keeps the URNs of two owners apart
 * @see urn:urn-smith:contract-checking:definition:namespace
 */
export const NamespaceSchema: v.GenericSchema<unknown, Namespace> = rt.define<Namespace>("urn:urn-smith:contract-checking:definition:namespace", rt.string(), rt.ruleCheck(core.atLeastCharactersRule, core.atLeastCharactersCheck, { count: rt.Decimal.of("2") }), rt.ruleCheck(core.atMostCharactersRule, core.atMostCharactersCheck, { count: rt.Decimal.of("32") }), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck, { pattern: "[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }), rt.ruleCheck(freeKeyRule, freeKeyCheck, {}));

/**
 * A name of lowercase words joined by hyphens
 *
 * @intent Names a domain, a property, a variant or an output the same way everywhere
 * @see urn:urn-smith:contract-checking:definition:name
 */
export type Name = string & v.Brand<"urn:urn-smith:contract-checking:definition:name">;

/**
 * A name of lowercase words joined by hyphens
 *
 * @intent Names a domain, a property, a variant or an output the same way everywhere
 * @see urn:urn-smith:contract-checking:definition:name
 */
export const NameSchema: v.GenericSchema<unknown, Name> = rt.define<Name>("urn:urn-smith:contract-checking:definition:name", rt.string(), rt.ruleCheck(core.atMostCharactersRule, core.atMostCharactersCheck, { count: rt.Decimal.of("63") }), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck, { pattern: "[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }), rt.ruleCheck(freeKeyRule, freeKeyCheck, {}));

/**
 * A semantic version of three whole numbers, such as 1.2.0
 *
 * @intent Lets a contract pin the version of each contract it uses
 * @see urn:urn-smith:contract-checking:definition:version
 */
export type Version = string & v.Brand<"urn:urn-smith:contract-checking:definition:version">;

/**
 * A semantic version of three whole numbers, such as 1.2.0
 *
 * @intent Lets a contract pin the version of each contract it uses
 * @see urn:urn-smith:contract-checking:definition:version
 */
export const VersionSchema: v.GenericSchema<unknown, Version> = rt.define<Version>("urn:urn-smith:contract-checking:definition:version", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck, { pattern: "(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)" }));

/**
 * One line of text that is not blank
 *
 * @intent Holds a description, an intent, a message or a fix
 * @see urn:urn-smith:contract-checking:definition:text
 */
export type Text = string & v.Brand<"urn:urn-smith:contract-checking:definition:text">;

/**
 * One line of text that is not blank
 *
 * @intent Holds a description, an intent, a message or a fix
 * @see urn:urn-smith:contract-checking:definition:text
 */
export const TextSchema: v.GenericSchema<unknown, Text> = rt.define<Text>("urn:urn-smith:contract-checking:definition:text", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck, { pattern: "[^\\n\\r]*[^ \\t\\n\\r][^\\n\\r]*" }));

/**
 * The header of a contract: its name, its version and what it is for
 *
 * @intent Names the contract and says why it exists
 * @see urn:urn-smith:contract-checking:definition:contract-header
 */
export type ContractHeaderFields = {
  namespace: Namespace;
  domain: Name;
  version: Version;
  description: Text;
  intent: Text;
};

/**
 * The header of a contract: its name, its version and what it is for
 *
 * @intent Names the contract and says why it exists
 * @see urn:urn-smith:contract-checking:definition:contract-header
 */
export type ContractHeader = ContractHeaderFields & v.Brand<"urn:urn-smith:contract-checking:definition:contract-header">;

/**
 * The header of a contract: its name, its version and what it is for
 *
 * @intent Names the contract and says why it exists
 * @see urn:urn-smith:contract-checking:definition:contract-header
 */
export const ContractHeaderSchema: v.GenericSchema<unknown, ContractHeader> = rt.define<ContractHeader>("urn:urn-smith:contract-checking:definition:contract-header", rt.object({ namespace: NamespaceSchema, domain: NameSchema, version: VersionSchema, description: TextSchema, intent: TextSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["namespace", "domain", "version", "description", "intent"] }));

/**
 * The word none
 *
 * @intent Says that a part has nothing in a place
 * @see urn:urn-smith:contract-checking:definition:none-word
 */
export type NoneWord = string & v.Brand<"urn:urn-smith:contract-checking:definition:none-word">;

/**
 * The word none
 *
 * @intent Says that a part has nothing in a place
 * @see urn:urn-smith:contract-checking:definition:none-word
 */
export const NoneWordSchema: v.GenericSchema<unknown, NoneWord> = rt.define<NoneWord>("urn:urn-smith:contract-checking:definition:none-word", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck, { choices: ["none"] }));

/**
 * The URN of a contract, such as urn:acme:billing
 *
 * @intent Names a contract in uses or in identifies
 * @see urn:urn-smith:contract-checking:definition:contract-urn
 */
export type ContractUrn = string & v.Brand<"urn:urn-smith:contract-checking:definition:contract-urn">;

/**
 * The URN of a contract, such as urn:acme:billing
 *
 * @intent Names a contract in uses or in identifies
 * @see urn:urn-smith:contract-checking:definition:contract-urn
 */
export const ContractUrnSchema: v.GenericSchema<unknown, ContractUrn> = rt.define<ContractUrn>("urn:urn-smith:contract-checking:definition:contract-urn", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck, { pattern: "urn:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }));

/**
 * The version of each contract that this contract uses, by its URN
 *
 * @intent Pins each contract whose parts this contract names
 * @see urn:urn-smith:contract-checking:definition:uses
 */
export type Uses = { [key: string]: Version } & v.Brand<"urn:urn-smith:contract-checking:definition:uses">;

/**
 * The version of each contract that this contract uses, by its URN
 *
 * @intent Pins each contract whose parts this contract names
 * @see urn:urn-smith:contract-checking:definition:uses
 */
export const UsesSchema: v.GenericSchema<unknown, Uses> = rt.define<Uses>("urn:urn-smith:contract-checking:definition:uses", rt.map(ContractUrnSchema, VersionSchema));

/**
 * The contracts that a contract uses, or none when there are none
 *
 * @intent Lets a contract write none where it has no contracts that a contract uses
 * @see urn:urn-smith:contract-checking:definition:uses-or-none
 */
export type UsesOrNone = (NoneWord | Uses) & v.Brand<"urn:urn-smith:contract-checking:definition:uses-or-none">;

/**
 * The contracts that a contract uses, or none when there are none
 *
 * @intent Lets a contract write none where it has no contracts that a contract uses
 * @see urn:urn-smith:contract-checking:definition:uses-or-none
 */
export const UsesOrNoneSchema: v.GenericSchema<unknown, UsesOrNone> = rt.define<UsesOrNone>("urn:urn-smith:contract-checking:definition:uses-or-none", rt.unionByJsonType({ string: NoneWordSchema, object: UsesSchema }));

/**
 * The name of a definition, a rule or an operation, which is not a kind or a reserved word
 *
 * @intent Names a part so that its URN never reads as a kind or a word of the language
 * @see urn:urn-smith:contract-checking:definition:part-name
 */
export type PartName = string & v.Brand<"urn:urn-smith:contract-checking:definition:part-name">;

/**
 * The name of a definition, a rule or an operation, which is not a kind or a reserved word
 *
 * @intent Names a part so that its URN never reads as a kind or a word of the language
 * @see urn:urn-smith:contract-checking:definition:part-name
 */
export const PartNameSchema: v.GenericSchema<unknown, PartName> = rt.define<PartName>("urn:urn-smith:contract-checking:definition:part-name", rt.string(), rt.ruleCheck(core.atMostCharactersRule, core.atMostCharactersCheck, { count: rt.Decimal.of("63") }), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck, { pattern: "[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }), rt.ruleCheck(notReservedRule, notReservedCheck, {}));

/**
 * A kind, a type parameter, or the URN of a definition
 *
 * @intent Names a type in a type expression
 * @see urn:urn-smith:contract-checking:definition:type-name
 */
export type TypeName = string & v.Brand<"urn:urn-smith:contract-checking:definition:type-name">;

/**
 * A kind, a type parameter, or the URN of a definition
 *
 * @intent Names a type in a type expression
 * @see urn:urn-smith:contract-checking:definition:type-name
 */
export const TypeNameSchema: v.GenericSchema<unknown, TypeName> = rt.define<TypeName>("urn:urn-smith:contract-checking:definition:type-name", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck, { pattern: "[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*|urn:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:(definition|rule|operation):[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }));

/**
 * A type argument: a name, or a definition applied to its own type arguments
 *
 * @intent Lets a type argument be a type of its own
 * @see urn:urn-smith:contract-checking:definition:type-argument
 */
export type TypeArgument = (TypeName | TypeArguments) & v.Brand<"urn:urn-smith:contract-checking:definition:type-argument">;

/**
 * A type argument: a name, or a definition applied to its own type arguments
 *
 * @intent Lets a type argument be a type of its own
 * @see urn:urn-smith:contract-checking:definition:type-argument
 */
export const TypeArgumentSchema: v.GenericSchema<unknown, TypeArgument> = rt.define<TypeArgument>("urn:urn-smith:contract-checking:definition:type-argument", rt.unionByJsonType({ string: TypeNameSchema, object: v.lazy(() => TypeArgumentsSchema) }));

/**
 * The type argument of each type parameter, by its name
 *
 * @intent Fills in each type parameter of a definition
 * @see urn:urn-smith:contract-checking:definition:type-arguments
 */
export type TypeArguments = { [key: string]: TypeArgument } & v.Brand<"urn:urn-smith:contract-checking:definition:type-arguments">;

/**
 * The type argument of each type parameter, by its name
 *
 * @intent Fills in each type parameter of a definition
 * @see urn:urn-smith:contract-checking:definition:type-arguments
 */
export const TypeArgumentsSchema: v.GenericSchema<unknown, TypeArguments> = rt.define<TypeArguments>("urn:urn-smith:contract-checking:definition:type-arguments", rt.map(TypeNameSchema, TypeArgumentSchema));

/**
 * A definition with type parameters, applied to its type arguments
 *
 * @intent Names a type such as a list of decimals
 * @see urn:urn-smith:contract-checking:definition:type-application
 */
export type TypeApplication = { [key: string]: TypeArguments } & v.Brand<"urn:urn-smith:contract-checking:definition:type-application">;

/**
 * A definition with type parameters, applied to its type arguments
 *
 * @intent Names a type such as a list of decimals
 * @see urn:urn-smith:contract-checking:definition:type-application
 */
export const TypeApplicationSchema: v.GenericSchema<unknown, TypeApplication> = rt.define<TypeApplication>("urn:urn-smith:contract-checking:definition:type-application", rt.map(TypeNameSchema, TypeArgumentsSchema), rt.ruleCheck(oneEntryRule, oneEntryCheck, {}));

/**
 * A type: a name, or a definition applied to its type arguments
 *
 * @intent Types a property, an item, an input or an output
 * @see urn:urn-smith:contract-checking:definition:type-expression
 */
export type TypeExpression = (TypeName | TypeApplication) & v.Brand<"urn:urn-smith:contract-checking:definition:type-expression">;

/**
 * A type: a name, or a definition applied to its type arguments
 *
 * @intent Types a property, an item, an input or an output
 * @see urn:urn-smith:contract-checking:definition:type-expression
 */
export const TypeExpressionSchema: v.GenericSchema<unknown, TypeExpression> = rt.define<TypeExpression>("urn:urn-smith:contract-checking:definition:type-expression", rt.unionByJsonType({ string: TypeNameSchema, object: TypeApplicationSchema }));

/**
 * The word any, which allows every kind
 *
 * @intent Lets a type parameter take a value of any kind
 * @see urn:urn-smith:contract-checking:definition:any-kind
 */
export type AnyKind = string & v.Brand<"urn:urn-smith:contract-checking:definition:any-kind">;

/**
 * The word any, which allows every kind
 *
 * @intent Lets a type parameter take a value of any kind
 * @see urn:urn-smith:contract-checking:definition:any-kind
 */
export const AnyKindSchema: v.GenericSchema<unknown, AnyKind> = rt.define<AnyKind>("urn:urn-smith:contract-checking:definition:any-kind", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck, { choices: ["any"] }));

/**
 * One of the seven kinds of value
 *
 * @intent Names the kind of a definition or of a place
 * @see urn:urn-smith:contract-checking:definition:kind
 */
export type Kind = string & v.Brand<"urn:urn-smith:contract-checking:definition:kind">;

/**
 * One of the seven kinds of value
 *
 * @intent Names the kind of a definition or of a place
 * @see urn:urn-smith:contract-checking:definition:kind
 */
export const KindSchema: v.GenericSchema<unknown, Kind> = rt.define<Kind>("urn:urn-smith:contract-checking:definition:kind", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck, { choices: ["boolean", "decimal", "string", "object", "array", "map", "union"] }));

/**
 * A list of kinds, each at most once
 *
 * @intent Lists the kinds that a type parameter allows
 * @see urn:urn-smith:contract-checking:definition:kinds
 */
export type Kinds = Kind[] & v.Brand<"urn:urn-smith:contract-checking:definition:kinds">;

/**
 * A list of kinds, each at most once
 *
 * @intent Lists the kinds that a type parameter allows
 * @see urn:urn-smith:contract-checking:definition:kinds
 */
export const KindsSchema: v.GenericSchema<unknown, Kinds> = rt.define<Kinds>("urn:urn-smith:contract-checking:definition:kinds", rt.list(KindSchema), rt.ruleCheck(core.atLeastItemsRule, core.atLeastItemsCheck, { count: rt.Decimal.of("1") }), rt.ruleCheck(core.distinctItemsRule, core.distinctItemsCheck, {}));

/**
 * The kinds that a type parameter allows: any, or a list of kinds
 *
 * @intent Limits what a type parameter may be
 * @see urn:urn-smith:contract-checking:definition:kind-limit
 */
export type KindLimit = (AnyKind | Kinds) & v.Brand<"urn:urn-smith:contract-checking:definition:kind-limit">;

/**
 * The kinds that a type parameter allows: any, or a list of kinds
 *
 * @intent Limits what a type parameter may be
 * @see urn:urn-smith:contract-checking:definition:kind-limit
 */
export const KindLimitSchema: v.GenericSchema<unknown, KindLimit> = rt.define<KindLimit>("urn:urn-smith:contract-checking:definition:kind-limit", rt.unionByJsonType({ string: AnyKindSchema, array: KindsSchema }));

/**
 * The type parameters of a part, each with the kinds it allows
 *
 * @intent Lets one part work on values of more than one type
 * @see urn:urn-smith:contract-checking:definition:type-parameters
 */
export type TypeParameters = { [key: string]: KindLimit } & v.Brand<"urn:urn-smith:contract-checking:definition:type-parameters">;

/**
 * The type parameters of a part, each with the kinds it allows
 *
 * @intent Lets one part work on values of more than one type
 * @see urn:urn-smith:contract-checking:definition:type-parameters
 */
export const TypeParametersSchema: v.GenericSchema<unknown, TypeParameters> = rt.define<TypeParameters>("urn:urn-smith:contract-checking:definition:type-parameters", rt.map(PartNameSchema, KindLimitSchema));

/**
 * The type parameters of a part, or none when there are none
 *
 * @intent Lets a contract write none where it has no type parameters of a part
 * @see urn:urn-smith:contract-checking:definition:type-parameters-or-none
 */
export type TypeParametersOrNone = (NoneWord | TypeParameters) & v.Brand<"urn:urn-smith:contract-checking:definition:type-parameters-or-none">;

/**
 * The type parameters of a part, or none when there are none
 *
 * @intent Lets a contract write none where it has no type parameters of a part
 * @see urn:urn-smith:contract-checking:definition:type-parameters-or-none
 */
export const TypeParametersOrNoneSchema: v.GenericSchema<unknown, TypeParametersOrNone> = rt.define<TypeParametersOrNone>("urn:urn-smith:contract-checking:definition:type-parameters-or-none", rt.unionByJsonType({ string: NoneWordSchema, object: TypeParametersSchema }));

/**
 * The type of each property of an object, by its name
 *
 * @intent Declares what an object holds
 * @see urn:urn-smith:contract-checking:definition:properties
 */
export type Properties = { [key: string]: TypeExpression } & v.Brand<"urn:urn-smith:contract-checking:definition:properties">;

/**
 * The type of each property of an object, by its name
 *
 * @intent Declares what an object holds
 * @see urn:urn-smith:contract-checking:definition:properties
 */
export const PropertiesSchema: v.GenericSchema<unknown, Properties> = rt.define<Properties>("urn:urn-smith:contract-checking:definition:properties", rt.map(NameSchema, TypeExpressionSchema), rt.ruleCheck(core.atLeastEntriesRule, core.atLeastEntriesCheck, { count: rt.Decimal.of("1") }));

/**
 * The type of each variant of a union, by its name
 *
 * @intent Declares the values that a union may hold
 * @see urn:urn-smith:contract-checking:definition:variants
 */
export type Variants = { [key: string]: TypeExpression } & v.Brand<"urn:urn-smith:contract-checking:definition:variants">;

/**
 * The type of each variant of a union, by its name
 *
 * @intent Declares the values that a union may hold
 * @see urn:urn-smith:contract-checking:definition:variants
 */
export const VariantsSchema: v.GenericSchema<unknown, Variants> = rt.define<Variants>("urn:urn-smith:contract-checking:definition:variants", rt.map(NameSchema, TypeExpressionSchema), rt.ruleCheck(core.atLeastEntriesRule, core.atLeastEntriesCheck, { count: rt.Decimal.of("2") }));

/**
 * The URN of a definition, a rule or an operation
 *
 * @intent Names a part of this contract or of a contract it uses
 * @see urn:urn-smith:contract-checking:definition:part-urn
 */
export type PartUrn = string & v.Brand<"urn:urn-smith:contract-checking:definition:part-urn">;

/**
 * The URN of a definition, a rule or an operation
 *
 * @intent Names a part of this contract or of a contract it uses
 * @see urn:urn-smith:contract-checking:definition:part-urn
 */
export const PartUrnSchema: v.GenericSchema<unknown, PartUrn> = rt.define<PartUrn>("urn:urn-smith:contract-checking:definition:part-urn", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck, { pattern: "urn:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:(definition|rule|operation):[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }));

/**
 * An argument as a list
 *
 * @intent Holds a list such as the choices of enum
 * @see urn:urn-smith:contract-checking:definition:argument-list
 */
export type ArgumentList = Argument[] & v.Brand<"urn:urn-smith:contract-checking:definition:argument-list">;

/**
 * An argument as a list
 *
 * @intent Holds a list such as the choices of enum
 * @see urn:urn-smith:contract-checking:definition:argument-list
 */
export const ArgumentListSchema: v.GenericSchema<unknown, ArgumentList> = rt.define<ArgumentList>("urn:urn-smith:contract-checking:definition:argument-list", rt.list(v.lazy(() => ArgumentSchema)));

/**
 * An argument: a text, a number, a boolean, a list or a map
 *
 * @intent Holds one value that a rule use gives
 * @see urn:urn-smith:contract-checking:definition:argument
 */
export type Argument = (string | rt.Decimal | boolean | ArgumentList | Arguments) & v.Brand<"urn:urn-smith:contract-checking:definition:argument">;

/**
 * An argument: a text, a number, a boolean, a list or a map
 *
 * @intent Holds one value that a rule use gives
 * @see urn:urn-smith:contract-checking:definition:argument
 */
export const ArgumentSchema: v.GenericSchema<unknown, Argument> = rt.define<Argument>("urn:urn-smith:contract-checking:definition:argument", rt.unionByJsonType({ string: rt.string(), number: rt.decimal(), boolean: rt.boolean(), array: ArgumentListSchema, object: v.lazy(() => ArgumentsSchema) }));

/**
 * The argument of each parameter, by its name
 *
 * @intent Gives a rule the values that its check needs
 * @see urn:urn-smith:contract-checking:definition:arguments
 */
export type Arguments = { [key: string]: Argument } & v.Brand<"urn:urn-smith:contract-checking:definition:arguments">;

/**
 * The argument of each parameter, by its name
 *
 * @intent Gives a rule the values that its check needs
 * @see urn:urn-smith:contract-checking:definition:arguments
 */
export const ArgumentsSchema: v.GenericSchema<unknown, Arguments> = rt.define<Arguments>("urn:urn-smith:contract-checking:definition:arguments", rt.map(NameSchema, ArgumentSchema));

/**
 * The arguments of a rule use, or none when there are none
 *
 * @intent Lets a contract write none where it has no arguments of a rule use
 * @see urn:urn-smith:contract-checking:definition:arguments-or-none
 */
export type ArgumentsOrNone = (NoneWord | Arguments) & v.Brand<"urn:urn-smith:contract-checking:definition:arguments-or-none">;

/**
 * The arguments of a rule use, or none when there are none
 *
 * @intent Lets a contract write none where it has no arguments of a rule use
 * @see urn:urn-smith:contract-checking:definition:arguments-or-none
 */
export const ArgumentsOrNoneSchema: v.GenericSchema<unknown, ArgumentsOrNone> = rt.define<ArgumentsOrNone>("urn:urn-smith:contract-checking:definition:arguments-or-none", rt.unionByJsonType({ string: NoneWordSchema, object: ArgumentsSchema }));

/**
 * One rule, by its URN, with its arguments
 *
 * @intent Applies a rule with the values that its check needs
 * @see urn:urn-smith:contract-checking:definition:rule-use
 */
export type RuleUse = { [key: string]: ArgumentsOrNone } & v.Brand<"urn:urn-smith:contract-checking:definition:rule-use">;

/**
 * One rule, by its URN, with its arguments
 *
 * @intent Applies a rule with the values that its check needs
 * @see urn:urn-smith:contract-checking:definition:rule-use
 */
export const RuleUseSchema: v.GenericSchema<unknown, RuleUse> = rt.define<RuleUse>("urn:urn-smith:contract-checking:definition:rule-use", rt.map(PartUrnSchema, ArgumentsOrNoneSchema), rt.ruleCheck(oneEntryRule, oneEntryCheck, {}));

/**
 * The rules that a place uses, each with its arguments
 *
 * @intent Constrains a definition, an operation or an output
 * @see urn:urn-smith:contract-checking:definition:rule-uses
 */
export type RuleUses = RuleUse[] & v.Brand<"urn:urn-smith:contract-checking:definition:rule-uses">;

/**
 * The rules that a place uses, each with its arguments
 *
 * @intent Constrains a definition, an operation or an output
 * @see urn:urn-smith:contract-checking:definition:rule-uses
 */
export const RuleUsesSchema: v.GenericSchema<unknown, RuleUses> = rt.define<RuleUses>("urn:urn-smith:contract-checking:definition:rule-uses", rt.list(RuleUseSchema), rt.ruleCheck(oneBoundPerSideRule, oneBoundPerSideCheck, {}), rt.ruleCheck(boundsInOrderRule, boundsInOrderCheck, {}));

/**
 * The rules that a place uses, or none when there are none
 *
 * @intent Lets a contract write none where it has no rules that a place uses
 * @see urn:urn-smith:contract-checking:definition:rule-uses-or-none
 */
export type RuleUsesOrNone = (NoneWord | RuleUses) & v.Brand<"urn:urn-smith:contract-checking:definition:rule-uses-or-none">;

/**
 * The rules that a place uses, or none when there are none
 *
 * @intent Lets a contract write none where it has no rules that a place uses
 * @see urn:urn-smith:contract-checking:definition:rule-uses-or-none
 */
export const RuleUsesOrNoneSchema: v.GenericSchema<unknown, RuleUsesOrNone> = rt.define<RuleUsesOrNone>("urn:urn-smith:contract-checking:definition:rule-uses-or-none", rt.unionByJsonType({ string: NoneWordSchema, array: RuleUsesSchema }));

/**
 * True when a part is on its way out
 *
 * @intent Warns each contract that still names the part
 * @see urn:urn-smith:contract-checking:definition:deprecated
 */
export type Deprecated = boolean & v.Brand<"urn:urn-smith:contract-checking:definition:deprecated">;

/**
 * True when a part is on its way out
 *
 * @intent Warns each contract that still names the part
 * @see urn:urn-smith:contract-checking:definition:deprecated
 */
export const DeprecatedSchema: v.GenericSchema<unknown, Deprecated> = rt.define<Deprecated>("urn:urn-smith:contract-checking:definition:deprecated", rt.boolean());

/**
 * A definition: its kind or the type it narrows, and what that kind needs
 *
 * @intent Declares one type of the domain with its rules
 * @see urn:urn-smith:contract-checking:definition:definition
 */
export type DefinitionFields = {
  description: Text;
  intent: Text;
  type: TypeExpression;
  "type-parameters": TypeParametersOrNone;
  properties?: Properties;
  items?: TypeExpression;
  keys?: TypeExpression;
  values?: TypeExpression;
  variants?: Variants;
  tag?: Name;
  identifier?: Name;
  identifies?: ContractUrn;
  rules: RuleUsesOrNone;
  deprecated?: Deprecated;
};

/**
 * A definition: its kind or the type it narrows, and what that kind needs
 *
 * @intent Declares one type of the domain with its rules
 * @see urn:urn-smith:contract-checking:definition:definition
 */
export type Definition = DefinitionFields & v.Brand<"urn:urn-smith:contract-checking:definition:definition">;

/**
 * A definition: its kind or the type it narrows, and what that kind needs
 *
 * @intent Declares one type of the domain with its rules
 * @see urn:urn-smith:contract-checking:definition:definition
 */
export const DefinitionSchema: v.GenericSchema<unknown, Definition> = rt.define<Definition>("urn:urn-smith:contract-checking:definition:definition", rt.object({ description: TextSchema, intent: TextSchema, type: TypeExpressionSchema, "type-parameters": TypeParametersOrNoneSchema, properties: PropertiesSchema, items: TypeExpressionSchema, keys: TypeExpressionSchema, values: TypeExpressionSchema, variants: VariantsSchema, tag: NameSchema, identifier: NameSchema, identifies: ContractUrnSchema, rules: RuleUsesOrNoneSchema, deprecated: DeprecatedSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["description", "intent", "type", "type-parameters", "rules"] }), rt.ruleCheck(structureOfAnObjectRule, structureOfAnObjectCheck, {}), rt.ruleCheck(structureOfAnArrayRule, structureOfAnArrayCheck, {}), rt.ruleCheck(structureOfAMapRule, structureOfAMapCheck, {}), rt.ruleCheck(structureOfAUnionRule, structureOfAUnionCheck, {}));

/**
 * The definitions of a contract by name
 *
 * @intent Holds each type that the contract declares
 * @see urn:urn-smith:contract-checking:definition:definitions
 */
export type Definitions = { [key: string]: Definition } & v.Brand<"urn:urn-smith:contract-checking:definition:definitions">;

/**
 * The definitions of a contract by name
 *
 * @intent Holds each type that the contract declares
 * @see urn:urn-smith:contract-checking:definition:definitions
 */
export const DefinitionsSchema: v.GenericSchema<unknown, Definitions> = rt.define<Definitions>("urn:urn-smith:contract-checking:definition:definitions", rt.map(PartNameSchema, DefinitionSchema));

/**
 * The definitions of a contract, or none when there are none
 *
 * @intent Lets a contract write none where it has no definitions of a contract
 * @see urn:urn-smith:contract-checking:definition:definitions-or-none
 */
export type DefinitionsOrNone = (NoneWord | Definitions) & v.Brand<"urn:urn-smith:contract-checking:definition:definitions-or-none">;

/**
 * The definitions of a contract, or none when there are none
 *
 * @intent Lets a contract write none where it has no definitions of a contract
 * @see urn:urn-smith:contract-checking:definition:definitions-or-none
 */
export const DefinitionsOrNoneSchema: v.GenericSchema<unknown, DefinitionsOrNone> = rt.define<DefinitionsOrNone>("urn:urn-smith:contract-checking:definition:definitions-or-none", rt.unionByJsonType({ string: NoneWordSchema, object: DefinitionsSchema }));

/**
 * A kind, an operation or an output
 *
 * @intent Names a place where a rule may be used
 * @see urn:urn-smith:contract-checking:definition:place
 */
export type Place = string & v.Brand<"urn:urn-smith:contract-checking:definition:place">;

/**
 * A kind, an operation or an output
 *
 * @intent Names a place where a rule may be used
 * @see urn:urn-smith:contract-checking:definition:place
 */
export const PlaceSchema: v.GenericSchema<unknown, Place> = rt.define<Place>("urn:urn-smith:contract-checking:definition:place", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck, { choices: ["boolean", "decimal", "string", "object", "array", "map", "union", "operation", "output"] }));

/**
 * A list of places, each at most once
 *
 * @intent Lists where a rule may be used
 * @see urn:urn-smith:contract-checking:definition:places
 */
export type Places = Place[] & v.Brand<"urn:urn-smith:contract-checking:definition:places">;

/**
 * A list of places, each at most once
 *
 * @intent Lists where a rule may be used
 * @see urn:urn-smith:contract-checking:definition:places
 */
export const PlacesSchema: v.GenericSchema<unknown, Places> = rt.define<Places>("urn:urn-smith:contract-checking:definition:places", rt.list(PlaceSchema), rt.ruleCheck(core.atLeastItemsRule, core.atLeastItemsCheck, { count: rt.Decimal.of("1") }), rt.ruleCheck(core.distinctItemsRule, core.distinctItemsCheck, {}));

/**
 * The places where a rule may be used, or none for a rule that the parse enforces
 *
 * @intent Lets the core write none for a rule that no contract uses
 * @see urn:urn-smith:contract-checking:definition:places-or-none
 */
export type PlacesOrNone = (NoneWord | Places) & v.Brand<"urn:urn-smith:contract-checking:definition:places-or-none">;

/**
 * The places where a rule may be used, or none for a rule that the parse enforces
 *
 * @intent Lets the core write none for a rule that no contract uses
 * @see urn:urn-smith:contract-checking:definition:places-or-none
 */
export const PlacesOrNoneSchema: v.GenericSchema<unknown, PlacesOrNone> = rt.define<PlacesOrNone>("urn:urn-smith:contract-checking:definition:places-or-none", rt.unionByJsonType({ string: NoneWordSchema, array: PlacesSchema }));

/**
 * The URN of the operation that checks a rule, or none for a rule that the parse enforces
 *
 * @intent Lets the core write none for a rule that no operation checks
 * @see urn:urn-smith:contract-checking:definition:check-or-none
 */
export type CheckOrNone = string & v.Brand<"urn:urn-smith:contract-checking:definition:check-or-none">;

/**
 * The URN of the operation that checks a rule, or none for a rule that the parse enforces
 *
 * @intent Lets the core write none for a rule that no operation checks
 * @see urn:urn-smith:contract-checking:definition:check-or-none
 */
export const CheckOrNoneSchema: v.GenericSchema<unknown, CheckOrNone> = rt.define<CheckOrNone>("urn:urn-smith:contract-checking:definition:check-or-none", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck, { pattern: "none|urn:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:(definition|rule|operation):[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }));

/**
 * Whether a broken rule is an error or a warning
 *
 * @intent Says whether a broken rule refuses the value
 * @see urn:urn-smith:contract-checking:definition:severity
 */
export type Severity = string & v.Brand<"urn:urn-smith:contract-checking:definition:severity">;

/**
 * Whether a broken rule is an error or a warning
 *
 * @intent Says whether a broken rule refuses the value
 * @see urn:urn-smith:contract-checking:definition:severity
 */
export const SeveritySchema: v.GenericSchema<unknown, Severity> = rt.define<Severity>("urn:urn-smith:contract-checking:definition:severity", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck, { choices: ["error", "warning"] }));

/**
 * A rule: where it applies, the operation that checks it, its message, its fix and its severity
 *
 * @intent Declares one constraint of the domain, with one meaning in every target
 * @see urn:urn-smith:contract-checking:definition:rule-declaration
 */
export type RuleDeclarationFields = {
  description: Text;
  intent: Text;
  "applies-to": PlacesOrNone;
  check: CheckOrNone;
  "failure-message": Text;
  fix: Text;
  severity: Severity;
  deprecated?: Deprecated;
};

/**
 * A rule: where it applies, the operation that checks it, its message, its fix and its severity
 *
 * @intent Declares one constraint of the domain, with one meaning in every target
 * @see urn:urn-smith:contract-checking:definition:rule-declaration
 */
export type RuleDeclaration = RuleDeclarationFields & v.Brand<"urn:urn-smith:contract-checking:definition:rule-declaration">;

/**
 * A rule: where it applies, the operation that checks it, its message, its fix and its severity
 *
 * @intent Declares one constraint of the domain, with one meaning in every target
 * @see urn:urn-smith:contract-checking:definition:rule-declaration
 */
export const RuleDeclarationSchema: v.GenericSchema<unknown, RuleDeclaration> = rt.define<RuleDeclaration>("urn:urn-smith:contract-checking:definition:rule-declaration", rt.object({ description: TextSchema, intent: TextSchema, "applies-to": PlacesOrNoneSchema, check: CheckOrNoneSchema, "failure-message": TextSchema, fix: TextSchema, severity: SeveritySchema, deprecated: DeprecatedSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["description", "intent", "applies-to", "check", "failure-message", "fix", "severity"] }));

/**
 * The rules of a contract by name
 *
 * @intent Holds each rule that the contract declares
 * @see urn:urn-smith:contract-checking:definition:rule-declarations
 */
export type RuleDeclarations = { [key: string]: RuleDeclaration } & v.Brand<"urn:urn-smith:contract-checking:definition:rule-declarations">;

/**
 * The rules of a contract by name
 *
 * @intent Holds each rule that the contract declares
 * @see urn:urn-smith:contract-checking:definition:rule-declarations
 */
export const RuleDeclarationsSchema: v.GenericSchema<unknown, RuleDeclarations> = rt.define<RuleDeclarations>("urn:urn-smith:contract-checking:definition:rule-declarations", rt.map(PartNameSchema, RuleDeclarationSchema));

/**
 * The rules of a contract, or none when there are none
 *
 * @intent Lets a contract write none where it has no rules of a contract
 * @see urn:urn-smith:contract-checking:definition:rule-declarations-or-none
 */
export type RuleDeclarationsOrNone = (NoneWord | RuleDeclarations) & v.Brand<"urn:urn-smith:contract-checking:definition:rule-declarations-or-none">;

/**
 * The rules of a contract, or none when there are none
 *
 * @intent Lets a contract write none where it has no rules of a contract
 * @see urn:urn-smith:contract-checking:definition:rule-declarations-or-none
 */
export const RuleDeclarationsOrNoneSchema: v.GenericSchema<unknown, RuleDeclarationsOrNone> = rt.define<RuleDeclarationsOrNone>("urn:urn-smith:contract-checking:definition:rule-declarations-or-none", rt.unionByJsonType({ string: NoneWordSchema, object: RuleDeclarationsSchema }));

/**
 * The name of an operation, which an implementation can hold in a text
 *
 * @intent Lets an implementation fail with the URN of its operation
 * @see urn:urn-smith:contract-checking:definition:operation-name
 */
export type OperationName = PartName & v.Brand<"urn:urn-smith:contract-checking:definition:operation-name">;

/**
 * The name of an operation, which an implementation can hold in a text
 *
 * @intent Lets an implementation fail with the URN of its operation
 * @see urn:urn-smith:contract-checking:definition:operation-name
 */
export const OperationNameSchema: v.GenericSchema<unknown, OperationName> = rt.define<OperationName>("urn:urn-smith:contract-checking:definition:operation-name", PartNameSchema, rt.ruleCheck(freeKeyRule, freeKeyCheck, {}));

/**
 * always or otherwise
 *
 * @intent Marks the only output, or the last one
 * @see urn:urn-smith:contract-checking:definition:guard-word
 */
export type GuardWord = string & v.Brand<"urn:urn-smith:contract-checking:definition:guard-word">;

/**
 * always or otherwise
 *
 * @intent Marks the only output, or the last one
 * @see urn:urn-smith:contract-checking:definition:guard-word
 */
export const GuardWordSchema: v.GenericSchema<unknown, GuardWord> = rt.define<GuardWord>("urn:urn-smith:contract-checking:definition:guard-word", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck, { choices: ["always", "otherwise"] }));

/**
 * A word of the body language, or the URN of an operation
 *
 * @intent Names what a node of a body does
 * @see urn:urn-smith:contract-checking:definition:body-key
 */
export type BodyKey = string & v.Brand<"urn:urn-smith:contract-checking:definition:body-key">;

/**
 * A word of the body language, or the URN of an operation
 *
 * @intent Names what a node of a body does
 * @see urn:urn-smith:contract-checking:definition:body-key
 */
export const BodyKeySchema: v.GenericSchema<unknown, BodyKey> = rt.define<BodyKey>("urn:urn-smith:contract-checking:definition:body-key", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck, { pattern: "[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*|urn:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:(definition|rule|operation):[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }));

/**
 * A node of a body as a map
 *
 * @intent Holds the arguments of a call or the parts of a let
 * @see urn:urn-smith:contract-checking:definition:tree-map
 */
export type TreeMap = { [key: string]: Tree } & v.Brand<"urn:urn-smith:contract-checking:definition:tree-map">;

/**
 * A node of a body as a map
 *
 * @intent Holds the arguments of a call or the parts of a let
 * @see urn:urn-smith:contract-checking:definition:tree-map
 */
export const TreeMapSchema: v.GenericSchema<unknown, TreeMap> = rt.define<TreeMap>("urn:urn-smith:contract-checking:definition:tree-map", rt.map(BodyKeySchema, v.lazy(() => TreeSchema)));

/**
 * A node of a body as a list
 *
 * @intent Holds the items of a literal list
 * @see urn:urn-smith:contract-checking:definition:tree-list
 */
export type TreeList = Tree[] & v.Brand<"urn:urn-smith:contract-checking:definition:tree-list">;

/**
 * A node of a body as a list
 *
 * @intent Holds the items of a literal list
 * @see urn:urn-smith:contract-checking:definition:tree-list
 */
export const TreeListSchema: v.GenericSchema<unknown, TreeList> = rt.define<TreeList>("urn:urn-smith:contract-checking:definition:tree-list", rt.list(v.lazy(() => TreeSchema)));

/**
 * A node of a body: a map, a text, a number, a boolean or a list
 *
 * @intent Holds what each node of a body gives to the node above it
 * @see urn:urn-smith:contract-checking:definition:tree
 */
export type Tree = (TreeMap | string | rt.Decimal | boolean | TreeList) & v.Brand<"urn:urn-smith:contract-checking:definition:tree">;

/**
 * A node of a body: a map, a text, a number, a boolean or a list
 *
 * @intent Holds what each node of a body gives to the node above it
 * @see urn:urn-smith:contract-checking:definition:tree
 */
export const TreeSchema: v.GenericSchema<unknown, Tree> = rt.define<Tree>("urn:urn-smith:contract-checking:definition:tree", rt.unionByJsonType({ object: TreeMapSchema, string: rt.string(), number: rt.decimal(), boolean: rt.boolean(), array: TreeListSchema }));

/**
 * A body: one call, path, literal, let or function
 *
 * @intent Computes a value from the input
 * @see urn:urn-smith:contract-checking:definition:body
 */
export type Body = { [key: string]: Tree } & v.Brand<"urn:urn-smith:contract-checking:definition:body">;

/**
 * A body: one call, path, literal, let or function
 *
 * @intent Computes a value from the input
 * @see urn:urn-smith:contract-checking:definition:body
 */
export const BodySchema: v.GenericSchema<unknown, Body> = rt.define<Body>("urn:urn-smith:contract-checking:definition:body", rt.map(BodyKeySchema, TreeSchema), rt.ruleCheck(oneEntryRule, oneEntryCheck, {}));

/**
 * The guard of an output: a guard word, or a body that gives a boolean
 *
 * @intent Chooses the output that an operation gives
 * @see urn:urn-smith:contract-checking:definition:guard
 */
export type Guard = (GuardWord | Body) & v.Brand<"urn:urn-smith:contract-checking:definition:guard">;

/**
 * The guard of an output: a guard word, or a body that gives a boolean
 *
 * @intent Chooses the output that an operation gives
 * @see urn:urn-smith:contract-checking:definition:guard
 */
export const GuardSchema: v.GenericSchema<unknown, Guard> = rt.define<Guard>("urn:urn-smith:contract-checking:definition:guard", rt.unionByJsonType({ string: GuardWordSchema, object: BodySchema }));

/**
 * An output: the type of its value, its rules and the guard that chooses it
 *
 * @intent Declares one result of an operation
 * @see urn:urn-smith:contract-checking:definition:output
 */
export type OutputFields = {
  value: TypeExpression;
  rules: RuleUsesOrNone;
  when: Guard;
};

/**
 * An output: the type of its value, its rules and the guard that chooses it
 *
 * @intent Declares one result of an operation
 * @see urn:urn-smith:contract-checking:definition:output
 */
export type Output = OutputFields & v.Brand<"urn:urn-smith:contract-checking:definition:output">;

/**
 * An output: the type of its value, its rules and the guard that chooses it
 *
 * @intent Declares one result of an operation
 * @see urn:urn-smith:contract-checking:definition:output
 */
export const OutputSchema: v.GenericSchema<unknown, Output> = rt.define<Output>("urn:urn-smith:contract-checking:definition:output", rt.object({ value: TypeExpressionSchema, rules: RuleUsesOrNoneSchema, when: GuardSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["value", "rules", "when"] }));

/**
 * One output, by its name
 *
 * @intent Names an output of an operation
 * @see urn:urn-smith:contract-checking:definition:output-entry
 */
export type OutputEntry = { [key: string]: Output } & v.Brand<"urn:urn-smith:contract-checking:definition:output-entry">;

/**
 * One output, by its name
 *
 * @intent Names an output of an operation
 * @see urn:urn-smith:contract-checking:definition:output-entry
 */
export const OutputEntrySchema: v.GenericSchema<unknown, OutputEntry> = rt.define<OutputEntry>("urn:urn-smith:contract-checking:definition:output-entry", rt.map(NameSchema, OutputSchema), rt.ruleCheck(oneEntryRule, oneEntryCheck, {}));

/**
 * The outputs of an operation, in order, each with its guard
 *
 * @intent Lets an operation give one of several results
 * @see urn:urn-smith:contract-checking:definition:outputs
 */
export type Outputs = OutputEntry[] & v.Brand<"urn:urn-smith:contract-checking:definition:outputs">;

/**
 * The outputs of an operation, in order, each with its guard
 *
 * @intent Lets an operation give one of several results
 * @see urn:urn-smith:contract-checking:definition:outputs
 */
export const OutputsSchema: v.GenericSchema<unknown, Outputs> = rt.define<Outputs>("urn:urn-smith:contract-checking:definition:outputs", rt.list(OutputEntrySchema), rt.ruleCheck(core.atLeastItemsRule, core.atLeastItemsCheck, { count: rt.Decimal.of("1") }), rt.ruleCheck(guardsInOrderRule, guardsInOrderCheck, {}));

/**
 * The body of an operation, or none when the implementation computes it
 *
 * @intent Lets an operation be compiled or written in the implementation
 * @see urn:urn-smith:contract-checking:definition:body-or-none
 */
export type BodyOrNone = (NoneWord | Body) & v.Brand<"urn:urn-smith:contract-checking:definition:body-or-none">;

/**
 * The body of an operation, or none when the implementation computes it
 *
 * @intent Lets an operation be compiled or written in the implementation
 * @see urn:urn-smith:contract-checking:definition:body-or-none
 */
export const BodyOrNoneSchema: v.GenericSchema<unknown, BodyOrNone> = rt.define<BodyOrNone>("urn:urn-smith:contract-checking:definition:body-or-none", rt.unionByJsonType({ string: NoneWordSchema, object: BodySchema }));

/**
 * An operation: its input, its outputs, its rules and its body, or none when the implementation computes it
 *
 * @intent Declares one computation of the domain
 * @see urn:urn-smith:contract-checking:definition:operation
 */
export type OperationFields = {
  description: Text;
  intent: Text;
  "type-parameters": TypeParametersOrNone;
  input: TypeExpression;
  outputs: Outputs;
  rules: RuleUsesOrNone;
  body: BodyOrNone;
  deprecated?: Deprecated;
};

/**
 * An operation: its input, its outputs, its rules and its body, or none when the implementation computes it
 *
 * @intent Declares one computation of the domain
 * @see urn:urn-smith:contract-checking:definition:operation
 */
export type Operation = OperationFields & v.Brand<"urn:urn-smith:contract-checking:definition:operation">;

/**
 * An operation: its input, its outputs, its rules and its body, or none when the implementation computes it
 *
 * @intent Declares one computation of the domain
 * @see urn:urn-smith:contract-checking:definition:operation
 */
export const OperationSchema: v.GenericSchema<unknown, Operation> = rt.define<Operation>("urn:urn-smith:contract-checking:definition:operation", rt.object({ description: TextSchema, intent: TextSchema, "type-parameters": TypeParametersOrNoneSchema, input: TypeExpressionSchema, outputs: OutputsSchema, rules: RuleUsesOrNoneSchema, body: BodyOrNoneSchema, deprecated: DeprecatedSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["description", "intent", "type-parameters", "input", "outputs", "rules", "body"] }), rt.ruleCheck(bodyGivesResultRule, bodyGivesResultCheck, {}));

/**
 * The operations of a contract by name
 *
 * @intent Holds each operation that the contract declares
 * @see urn:urn-smith:contract-checking:definition:operations
 */
export type Operations = { [key: string]: Operation } & v.Brand<"urn:urn-smith:contract-checking:definition:operations">;

/**
 * The operations of a contract by name
 *
 * @intent Holds each operation that the contract declares
 * @see urn:urn-smith:contract-checking:definition:operations
 */
export const OperationsSchema: v.GenericSchema<unknown, Operations> = rt.define<Operations>("urn:urn-smith:contract-checking:definition:operations", rt.map(OperationNameSchema, OperationSchema));

/**
 * The operations of a contract, or none when there are none
 *
 * @intent Lets a contract write none where it has no operations of a contract
 * @see urn:urn-smith:contract-checking:definition:operations-or-none
 */
export type OperationsOrNone = (NoneWord | Operations) & v.Brand<"urn:urn-smith:contract-checking:definition:operations-or-none">;

/**
 * The operations of a contract, or none when there are none
 *
 * @intent Lets a contract write none where it has no operations of a contract
 * @see urn:urn-smith:contract-checking:definition:operations-or-none
 */
export const OperationsOrNoneSchema: v.GenericSchema<unknown, OperationsOrNone> = rt.define<OperationsOrNone>("urn:urn-smith:contract-checking:definition:operations-or-none", rt.unionByJsonType({ string: NoneWordSchema, object: OperationsSchema }));

/**
 * A domain contract: its header, the contracts it uses, and its definitions, rules and operations
 *
 * @intent Gives one file the whole description of one domain
 * @see urn:urn-smith:contract-checking:definition:domain-contract
 */
export type DomainContractFields = {
  contract: ContractHeader;
  uses: UsesOrNone;
  definitions: DefinitionsOrNone;
  rules: RuleDeclarationsOrNone;
  operations: OperationsOrNone;
};

/**
 * A domain contract: its header, the contracts it uses, and its definitions, rules and operations
 *
 * @intent Gives one file the whole description of one domain
 * @see urn:urn-smith:contract-checking:definition:domain-contract
 */
export type DomainContract = DomainContractFields & v.Brand<"urn:urn-smith:contract-checking:definition:domain-contract">;

/**
 * A domain contract: its header, the contracts it uses, and its definitions, rules and operations
 *
 * @intent Gives one file the whole description of one domain
 * @see urn:urn-smith:contract-checking:definition:domain-contract
 */
export const DomainContractSchema: v.GenericSchema<unknown, DomainContract> = rt.define<DomainContract>("urn:urn-smith:contract-checking:definition:domain-contract", rt.object({ contract: ContractHeaderSchema, uses: UsesOrNoneSchema, definitions: DefinitionsOrNoneSchema, rules: RuleDeclarationsOrNoneSchema, operations: OperationsOrNoneSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["contract", "uses", "definitions", "rules", "operations"] }));

/**
 * The text of each contract file of a set, by its file name
 *
 * @intent Gives the checks of the whole set every file at once
 * @see urn:urn-smith:contract-checking:definition:contract-set
 */
export type ContractSet = { [key: string]: string } & v.Brand<"urn:urn-smith:contract-checking:definition:contract-set">;

/**
 * The text of each contract file of a set, by its file name
 *
 * @intent Gives the checks of the whole set every file at once
 * @see urn:urn-smith:contract-checking:definition:contract-set
 */
export const ContractSetSchema: v.GenericSchema<unknown, ContractSet> = rt.define<ContractSet>("urn:urn-smith:contract-checking:definition:contract-set", rt.map(rt.string(), rt.string()));

/**
 * A name or a choice to check
 *
 * @intent Types the input of the check of free-key
 * @see urn:urn-smith:contract-checking:definition:name-check-input
 */
export type NameCheckInputFields = {
  value: string;
};

/**
 * A name or a choice to check
 *
 * @intent Types the input of the check of free-key
 * @see urn:urn-smith:contract-checking:definition:name-check-input
 */
export type NameCheckInput = NameCheckInputFields & v.Brand<"urn:urn-smith:contract-checking:definition:name-check-input">;

/**
 * A name or a choice to check
 *
 * @intent Types the input of the check of free-key
 * @see urn:urn-smith:contract-checking:definition:name-check-input
 */
export const NameCheckInputSchema: v.GenericSchema<unknown, NameCheckInput> = rt.define<NameCheckInput>("urn:urn-smith:contract-checking:definition:name-check-input", rt.object({ value: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["value"] }));

/**
 * A part name to check
 *
 * @intent Types the input of the check of not-reserved
 * @see urn:urn-smith:contract-checking:definition:part-name-check-input
 */
export type PartNameCheckInputFields = {
  value: PartName;
};

/**
 * A part name to check
 *
 * @intent Types the input of the check of not-reserved
 * @see urn:urn-smith:contract-checking:definition:part-name-check-input
 */
export type PartNameCheckInput = PartNameCheckInputFields & v.Brand<"urn:urn-smith:contract-checking:definition:part-name-check-input">;

/**
 * A part name to check
 *
 * @intent Types the input of the check of not-reserved
 * @see urn:urn-smith:contract-checking:definition:part-name-check-input
 */
export const PartNameCheckInputSchema: v.GenericSchema<unknown, PartNameCheckInput> = rt.define<PartNameCheckInput>("urn:urn-smith:contract-checking:definition:part-name-check-input", rt.object({ value: PartNameSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["value"] }));

/**
 * A map to check
 *
 * @intent Types the input of the check of one-entry
 * @see urn:urn-smith:contract-checking:definition:map-check-input
 */
export type MapCheckInputFields<T> = {
  value: core.MapOf<T>;
};

/**
 * A map to check
 *
 * @intent Types the input of the check of one-entry
 * @see urn:urn-smith:contract-checking:definition:map-check-input
 */
export type MapCheckInput<T> = MapCheckInputFields<T> & v.Brand<"urn:urn-smith:contract-checking:definition:map-check-input">;

/**
 * A map to check
 *
 * @intent Types the input of the check of one-entry
 * @see urn:urn-smith:contract-checking:definition:map-check-input
 */
export const mapCheckInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, MapCheckInput<T>> =>
  rt.define<MapCheckInput<T>>("urn:urn-smith:contract-checking:definition:map-check-input", rt.object({ value: core.mapOfSchema(t) }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["value"] }));

/**
 * A definition to check
 *
 * @intent Types the input of the checks of the four structure rules
 * @see urn:urn-smith:contract-checking:definition:definition-check-input
 */
export type DefinitionCheckInputFields = {
  value: Definition;
};

/**
 * A definition to check
 *
 * @intent Types the input of the checks of the four structure rules
 * @see urn:urn-smith:contract-checking:definition:definition-check-input
 */
export type DefinitionCheckInput = DefinitionCheckInputFields & v.Brand<"urn:urn-smith:contract-checking:definition:definition-check-input">;

/**
 * A definition to check
 *
 * @intent Types the input of the checks of the four structure rules
 * @see urn:urn-smith:contract-checking:definition:definition-check-input
 */
export const DefinitionCheckInputSchema: v.GenericSchema<unknown, DefinitionCheckInput> = rt.define<DefinitionCheckInput>("urn:urn-smith:contract-checking:definition:definition-check-input", rt.object({ value: DefinitionSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["value"] }));

/**
 * An operation to check
 *
 * @intent Types the input of the check of body-gives-result
 * @see urn:urn-smith:contract-checking:definition:operation-check-input
 */
export type OperationCheckInputFields = {
  value: Operation;
};

/**
 * An operation to check
 *
 * @intent Types the input of the check of body-gives-result
 * @see urn:urn-smith:contract-checking:definition:operation-check-input
 */
export type OperationCheckInput = OperationCheckInputFields & v.Brand<"urn:urn-smith:contract-checking:definition:operation-check-input">;

/**
 * An operation to check
 *
 * @intent Types the input of the check of body-gives-result
 * @see urn:urn-smith:contract-checking:definition:operation-check-input
 */
export const OperationCheckInputSchema: v.GenericSchema<unknown, OperationCheckInput> = rt.define<OperationCheckInput>("urn:urn-smith:contract-checking:definition:operation-check-input", rt.object({ value: OperationSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["value"] }));

/**
 * The outputs of an operation to check
 *
 * @intent Types the input of the check of guards-in-order
 * @see urn:urn-smith:contract-checking:definition:outputs-check-input
 */
export type OutputsCheckInputFields = {
  value: Outputs;
};

/**
 * The outputs of an operation to check
 *
 * @intent Types the input of the check of guards-in-order
 * @see urn:urn-smith:contract-checking:definition:outputs-check-input
 */
export type OutputsCheckInput = OutputsCheckInputFields & v.Brand<"urn:urn-smith:contract-checking:definition:outputs-check-input">;

/**
 * The outputs of an operation to check
 *
 * @intent Types the input of the check of guards-in-order
 * @see urn:urn-smith:contract-checking:definition:outputs-check-input
 */
export const OutputsCheckInputSchema: v.GenericSchema<unknown, OutputsCheckInput> = rt.define<OutputsCheckInput>("urn:urn-smith:contract-checking:definition:outputs-check-input", rt.object({ value: OutputsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["value"] }));

/**
 * The rule uses of a place to check
 *
 * @intent Types the input of the checks of the two bound rules
 * @see urn:urn-smith:contract-checking:definition:rule-uses-check-input
 */
export type RuleUsesCheckInputFields = {
  value: RuleUses;
};

/**
 * The rule uses of a place to check
 *
 * @intent Types the input of the checks of the two bound rules
 * @see urn:urn-smith:contract-checking:definition:rule-uses-check-input
 */
export type RuleUsesCheckInput = RuleUsesCheckInputFields & v.Brand<"urn:urn-smith:contract-checking:definition:rule-uses-check-input">;

/**
 * The rule uses of a place to check
 *
 * @intent Types the input of the checks of the two bound rules
 * @see urn:urn-smith:contract-checking:definition:rule-uses-check-input
 */
export const RuleUsesCheckInputSchema: v.GenericSchema<unknown, RuleUsesCheckInput> = rt.define<RuleUsesCheckInput>("urn:urn-smith:contract-checking:definition:rule-uses-check-input", rt.object({ value: RuleUsesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["value"] }));

/**
 * A set of contract files to check
 *
 * @intent Types the input of the check of each rule that reads the whole set
 * @see urn:urn-smith:contract-checking:definition:set-check-input
 */
export type SetCheckInputFields = {
  value: ContractSet;
};

/**
 * A set of contract files to check
 *
 * @intent Types the input of the check of each rule that reads the whole set
 * @see urn:urn-smith:contract-checking:definition:set-check-input
 */
export type SetCheckInput = SetCheckInputFields & v.Brand<"urn:urn-smith:contract-checking:definition:set-check-input">;

/**
 * A set of contract files to check
 *
 * @intent Types the input of the check of each rule that reads the whole set
 * @see urn:urn-smith:contract-checking:definition:set-check-input
 */
export const SetCheckInputSchema: v.GenericSchema<unknown, SetCheckInput> = rt.define<SetCheckInput>("urn:urn-smith:contract-checking:definition:set-check-input", rt.object({ value: ContractSetSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["value"] }));

/**
 * One output by its name
 *
 * @intent Types the input of guard-of
 * @see urn:urn-smith:contract-checking:definition:output-entry-input
 */
export type OutputEntryInputFields = {
  value: OutputEntry;
};

/**
 * One output by its name
 *
 * @intent Types the input of guard-of
 * @see urn:urn-smith:contract-checking:definition:output-entry-input
 */
export type OutputEntryInput = OutputEntryInputFields & v.Brand<"urn:urn-smith:contract-checking:definition:output-entry-input">;

/**
 * One output by its name
 *
 * @intent Types the input of guard-of
 * @see urn:urn-smith:contract-checking:definition:output-entry-input
 */
export const OutputEntryInputSchema: v.GenericSchema<unknown, OutputEntryInput> = rt.define<OutputEntryInput>("urn:urn-smith:contract-checking:definition:output-entry-input", rt.object({ value: OutputEntrySchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["value"] }));

/**
 * A guard
 *
 * @intent Types the input of guard-is-body
 * @see urn:urn-smith:contract-checking:definition:guard-input
 */
export type GuardInputFields = {
  value: Guard;
};

/**
 * A guard
 *
 * @intent Types the input of guard-is-body
 * @see urn:urn-smith:contract-checking:definition:guard-input
 */
export type GuardInput = GuardInputFields & v.Brand<"urn:urn-smith:contract-checking:definition:guard-input">;

/**
 * A guard
 *
 * @intent Types the input of guard-is-body
 * @see urn:urn-smith:contract-checking:definition:guard-input
 */
export const GuardInputSchema: v.GenericSchema<unknown, GuardInput> = rt.define<GuardInput>("urn:urn-smith:contract-checking:definition:guard-input", rt.object({ value: GuardSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["value"] }));

/**
 * A guard and a guard word
 *
 * @intent Types the input of guard-is
 * @see urn:urn-smith:contract-checking:definition:guard-word-input
 */
export type GuardWordInputFields = {
  guard: Guard;
  word: string;
};

/**
 * A guard and a guard word
 *
 * @intent Types the input of guard-is
 * @see urn:urn-smith:contract-checking:definition:guard-word-input
 */
export type GuardWordInput = GuardWordInputFields & v.Brand<"urn:urn-smith:contract-checking:definition:guard-word-input">;

/**
 * A guard and a guard word
 *
 * @intent Types the input of guard-is
 * @see urn:urn-smith:contract-checking:definition:guard-word-input
 */
export const GuardWordInputSchema: v.GenericSchema<unknown, GuardWordInput> = rt.define<GuardWordInput>("urn:urn-smith:contract-checking:definition:guard-word-input", rt.object({ guard: GuardSchema, word: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["guard", "word"] }));

/**
 * One rule use
 *
 * @intent Types the input of rule-name
 * @see urn:urn-smith:contract-checking:definition:rule-use-input
 */
export type RuleUseInputFields = {
  value: RuleUse;
};

/**
 * One rule use
 *
 * @intent Types the input of rule-name
 * @see urn:urn-smith:contract-checking:definition:rule-use-input
 */
export type RuleUseInput = RuleUseInputFields & v.Brand<"urn:urn-smith:contract-checking:definition:rule-use-input">;

/**
 * One rule use
 *
 * @intent Types the input of rule-name
 * @see urn:urn-smith:contract-checking:definition:rule-use-input
 */
export const RuleUseInputSchema: v.GenericSchema<unknown, RuleUseInput> = rt.define<RuleUseInput>("urn:urn-smith:contract-checking:definition:rule-use-input", rt.object({ value: RuleUseSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["value"] }));

/**
 * A rule use and the two rule URNs it may have
 *
 * @intent Types the input of is-named
 * @see urn:urn-smith:contract-checking:definition:named-input
 */
export type NamedInputFields = {
  use: RuleUse;
  first: string;
  second: string;
};

/**
 * A rule use and the two rule URNs it may have
 *
 * @intent Types the input of is-named
 * @see urn:urn-smith:contract-checking:definition:named-input
 */
export type NamedInput = NamedInputFields & v.Brand<"urn:urn-smith:contract-checking:definition:named-input">;

/**
 * A rule use and the two rule URNs it may have
 *
 * @intent Types the input of is-named
 * @see urn:urn-smith:contract-checking:definition:named-input
 */
export const NamedInputSchema: v.GenericSchema<unknown, NamedInput> = rt.define<NamedInput>("urn:urn-smith:contract-checking:definition:named-input", rt.object({ use: RuleUseSchema, first: rt.string(), second: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["use", "first", "second"] }));

/**
 * The rule uses of a place and two rule URNs
 *
 * @intent Types the input of named-count
 * @see urn:urn-smith:contract-checking:definition:named-count-input
 */
export type NamedCountInputFields = {
  uses: RuleUses;
  first: string;
  second: string;
};

/**
 * The rule uses of a place and two rule URNs
 *
 * @intent Types the input of named-count
 * @see urn:urn-smith:contract-checking:definition:named-count-input
 */
export type NamedCountInput = NamedCountInputFields & v.Brand<"urn:urn-smith:contract-checking:definition:named-count-input">;

/**
 * The rule uses of a place and two rule URNs
 *
 * @intent Types the input of named-count
 * @see urn:urn-smith:contract-checking:definition:named-count-input
 */
export const NamedCountInputSchema: v.GenericSchema<unknown, NamedCountInput> = rt.define<NamedCountInput>("urn:urn-smith:contract-checking:definition:named-count-input", rt.object({ uses: RuleUsesSchema, first: rt.string(), second: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["uses", "first", "second"] }));

/**
 * A rule use and the name of its bound parameter
 *
 * @intent Types the input of has-bound and bound-of
 * @see urn:urn-smith:contract-checking:definition:bound-query
 */
export type BoundQueryFields = {
  use: RuleUse;
  parameter: string;
};

/**
 * A rule use and the name of its bound parameter
 *
 * @intent Types the input of has-bound and bound-of
 * @see urn:urn-smith:contract-checking:definition:bound-query
 */
export type BoundQuery = BoundQueryFields & v.Brand<"urn:urn-smith:contract-checking:definition:bound-query">;

/**
 * A rule use and the name of its bound parameter
 *
 * @intent Types the input of has-bound and bound-of
 * @see urn:urn-smith:contract-checking:definition:bound-query
 */
export const BoundQuerySchema: v.GenericSchema<unknown, BoundQuery> = rt.define<BoundQuery>("urn:urn-smith:contract-checking:definition:bound-query", rt.object({ use: RuleUseSchema, parameter: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["use", "parameter"] }));

/**
 * A lower and an upper bound rule use, and the name of their bound parameter
 *
 * @intent Types the input of in-order
 * @see urn:urn-smith:contract-checking:definition:order-input
 */
export type OrderInputFields = {
  low: RuleUse;
  high: RuleUse;
  parameter: string;
};

/**
 * A lower and an upper bound rule use, and the name of their bound parameter
 *
 * @intent Types the input of in-order
 * @see urn:urn-smith:contract-checking:definition:order-input
 */
export type OrderInput = OrderInputFields & v.Brand<"urn:urn-smith:contract-checking:definition:order-input">;

/**
 * A lower and an upper bound rule use, and the name of their bound parameter
 *
 * @intent Types the input of in-order
 * @see urn:urn-smith:contract-checking:definition:order-input
 */
export const OrderInputSchema: v.GenericSchema<unknown, OrderInput> = rt.define<OrderInput>("urn:urn-smith:contract-checking:definition:order-input", rt.object({ low: RuleUseSchema, high: RuleUseSchema, parameter: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["low", "high", "parameter"] }));

/**
 * The rule uses of a place, the two lower and the two upper rule URNs of a measure, and the name of its bound parameter
 *
 * @intent Types the input of measure-in-order
 * @see urn:urn-smith:contract-checking:definition:measure-input
 */
export type MeasureInputFields = {
  uses: RuleUses;
  "lower-first": string;
  "lower-second": string;
  "upper-first": string;
  "upper-second": string;
  parameter: string;
};

/**
 * The rule uses of a place, the two lower and the two upper rule URNs of a measure, and the name of its bound parameter
 *
 * @intent Types the input of measure-in-order
 * @see urn:urn-smith:contract-checking:definition:measure-input
 */
export type MeasureInput = MeasureInputFields & v.Brand<"urn:urn-smith:contract-checking:definition:measure-input">;

/**
 * The rule uses of a place, the two lower and the two upper rule URNs of a measure, and the name of its bound parameter
 *
 * @intent Types the input of measure-in-order
 * @see urn:urn-smith:contract-checking:definition:measure-input
 */
export const MeasureInputSchema: v.GenericSchema<unknown, MeasureInput> = rt.define<MeasureInput>("urn:urn-smith:contract-checking:definition:measure-input", rt.object({ uses: RuleUsesSchema, "lower-first": rt.string(), "lower-second": rt.string(), "upper-first": rt.string(), "upper-second": rt.string(), parameter: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["uses", "lower-first", "lower-second", "upper-first", "upper-second", "parameter"] }));

/**
 * A path that the command reads, and the error of the read, empty when the read worked
 *
 * @intent Types the input of readable-path-check
 * @see urn:urn-smith:contract-checking:definition:read-result
 */
export type ReadResultFields = {
  path: string;
  error: string;
};

/**
 * A path that the command reads, and the error of the read, empty when the read worked
 *
 * @intent Types the input of readable-path-check
 * @see urn:urn-smith:contract-checking:definition:read-result
 */
export type ReadResult = ReadResultFields & v.Brand<"urn:urn-smith:contract-checking:definition:read-result">;

/**
 * A path that the command reads, and the error of the read, empty when the read worked
 *
 * @intent Types the input of readable-path-check
 * @see urn:urn-smith:contract-checking:definition:read-result
 */
export const ReadResultSchema: v.GenericSchema<unknown, ReadResult> = rt.define<ReadResult>("urn:urn-smith:contract-checking:definition:read-result", rt.object({ path: rt.string(), error: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["path", "error"] }));

export interface ContractCheckingImplementation {
  /**
   * True when no file of the set breaks the rule acyclic-parts
   *
   * @intent Checks the rule acyclic-parts across the whole set
   * @see urn:urn-smith:contract-checking:operation:acyclic-parts-check
   */
  acyclicPartsCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule acyclic-uses
   *
   * @intent Checks the rule acyclic-uses across the whole set
   * @see urn:urn-smith:contract-checking:operation:acyclic-uses-check
   */
  acyclicUsesCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule listed-place
   *
   * @intent Checks the rule listed-place across the whole set
   * @see urn:urn-smith:contract-checking:operation:listed-place-check
   */
  listedPlaceCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule block-style
   *
   * @intent Checks the rule block-style across the whole set
   * @see urn:urn-smith:contract-checking:operation:block-style-check
   */
  blockStyleCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule body-form
   *
   * @intent Checks the rule body-form across the whole set
   * @see urn:urn-smith:contract-checking:operation:body-form-check
   */
  bodyFormCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule bound-name
   *
   * @intent Checks the rule bound-name across the whole set
   * @see urn:urn-smith:contract-checking:operation:bound-name-check
   */
  boundNameCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule call-arguments
   *
   * @intent Checks the rule call-arguments across the whole set
   * @see urn:urn-smith:contract-checking:operation:call-arguments-check
   */
  callArgumentsCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule contract-file-name
   *
   * @intent Checks the rule contract-file-name across the whole set
   * @see urn:urn-smith:contract-checking:operation:contract-file-name-check
   */
  contractFileNameCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule deprecated-part
   *
   * @intent Checks the rule deprecated-part across the whole set
   * @see urn:urn-smith:contract-checking:operation:deprecated-part-check
   */
  deprecatedPartCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule distinct-variants
   *
   * @intent Checks the rule distinct-variants across the whole set
   * @see urn:urn-smith:contract-checking:operation:distinct-variants-check
   */
  distinctVariantsCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule domain-matches-file
   *
   * @intent Checks the rule domain-matches-file across the whole set
   * @see urn:urn-smith:contract-checking:operation:domain-matches-file-check
   */
  domainMatchesFileCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule finite-definition
   *
   * @intent Checks the rule finite-definition across the whole set
   * @see urn:urn-smith:contract-checking:operation:finite-definition-check
   */
  finiteDefinitionCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule free-domain-name
   *
   * @intent Checks the rule free-domain-name across the whole set
   * @see urn:urn-smith:contract-checking:operation:free-domain-name-check
   */
  freeDomainNameCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule free-generated-name
   *
   * @intent Checks the rule free-generated-name across the whole set
   * @see urn:urn-smith:contract-checking:operation:free-generated-name-check
   */
  freeGeneratedNameCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule guarded-read
   *
   * @intent Checks the rule guarded-read across the whole set
   * @see urn:urn-smith:contract-checking:operation:guarded-read-check
   */
  guardedReadCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule identified-contract
   *
   * @intent Checks the rule identified-contract across the whole set
   * @see urn:urn-smith:contract-checking:operation:identified-contract-check
   */
  identifiedContractCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule identifier-property
   *
   * @intent Checks the rule identifier-property across the whole set
   * @see urn:urn-smith:contract-checking:operation:identifier-property-check
   */
  identifierPropertyCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule known-part
   *
   * @intent Checks the rule known-part across the whole set
   * @see urn:urn-smith:contract-checking:operation:known-part-check
   */
  knownPartCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule known-property
   *
   * @intent Checks the rule known-property across the whole set
   * @see urn:urn-smith:contract-checking:operation:known-property-check
   */
  knownPropertyCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule listed-contract
   *
   * @intent Checks the rule listed-contract across the whole set
   * @see urn:urn-smith:contract-checking:operation:listed-contract-check
   */
  listedContractCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule loaded-contract
   *
   * @intent Checks the rule loaded-contract across the whole set
   * @see urn:urn-smith:contract-checking:operation:loaded-contract-check
   */
  loadedContractCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule message-parameters
   *
   * @intent Checks the rule message-parameters across the whole set
   * @see urn:urn-smith:contract-checking:operation:message-parameters-check
   */
  messageParametersCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule named-contract
   *
   * @intent Checks the rule named-contract across the whole set
   * @see urn:urn-smith:contract-checking:operation:named-contract-check
   */
  namedContractCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule one-file-per-contract
   *
   * @intent Checks the rule one-file-per-contract across the whole set
   * @see urn:urn-smith:contract-checking:operation:one-file-per-contract-check
   */
  oneFilePerContractCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule parse-rule-in-core
   *
   * @intent Checks the rule parse-rule-in-core across the whole set
   * @see urn:urn-smith:contract-checking:operation:parse-rule-in-core-check
   */
  parseRuleInCoreCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule pinned-version
   *
   * @intent Checks the rule pinned-version across the whole set
   * @see urn:urn-smith:contract-checking:operation:pinned-version-check
   */
  pinnedVersionCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule plain-decimal
   *
   * @intent Checks the rule plain-decimal across the whole set
   * @see urn:urn-smith:contract-checking:operation:plain-decimal-check
   */
  plainDecimalCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule right-section
   *
   * @intent Checks the rule right-section across the whole set
   * @see urn:urn-smith:contract-checking:operation:right-section-check
   */
  rightSectionCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule rule-arguments
   *
   * @intent Checks the rule rule-arguments across the whole set
   * @see urn:urn-smith:contract-checking:operation:rule-arguments-check
   */
  ruleArgumentsCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule tagged-variants
   *
   * @intent Checks the rule tagged-variants across the whole set
   * @see urn:urn-smith:contract-checking:operation:tagged-variants-check
   */
  taggedVariantsCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule type-arguments-match
   *
   * @intent Checks the rule type-arguments-match across the whole set
   * @see urn:urn-smith:contract-checking:operation:type-arguments-match-check
   */
  typeArgumentsMatchCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule type-match
   *
   * @intent Checks the rule type-match across the whole set
   * @see urn:urn-smith:contract-checking:operation:type-match-check
   */
  typeMatchCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule unique-domain
   *
   * @intent Checks the rule unique-domain across the whole set
   * @see urn:urn-smith:contract-checking:operation:unique-domain-check
   */
  uniqueDomainCheck(input: SetCheckInputFields): boolean;
}

/**
 * True when the part name is not a kind or a reserved word
 *
 * @intent Checks the rule not-reserved
 * @see urn:urn-smith:contract-checking:operation:not-reserved-check
 */
export function notReservedCheck(input: PartNameCheckInputFields): boolean {
  return core.not({ value: core.matches({ text: input.value, regex: rt.parseOrFail(core.RegexSchema, "boolean|decimal|string|object|array|map|union|none|always|otherwise|function|any", "urn:urn-smith:contract-checking:operation:not-reserved-check") }) });
}

/**
 * True when the map has exactly one entry
 *
 * @intent Checks the rule one-entry
 * @see urn:urn-smith:contract-checking:operation:one-entry-check
 */
export function oneEntryCheck<T>(input: MapCheckInputFields<T>): boolean {
  return core.equals<rt.Decimal>({ left: core.size<core.Entry<T>>({ list: core.entries<T>({ map: input.value }) }), right: rt.Decimal.of("1") });
}

/**
 * True when a definition of the kind object has properties, and no other definition has properties or identifier
 *
 * @intent Checks the rule structure-of-an-object
 * @see urn:urn-smith:contract-checking:operation:structure-of-an-object-check
 */
export function structureOfAnObjectCheck(input: DefinitionCheckInputFields): boolean {
  return ((core.equals<string>({ left: rt.variantOf(input.value.type, { string: "name", object: "application" }), right: "name" }) && core.equals<string>({ left: (input.value.type as string), right: "object" })) ? rt.has(input, ["value", "properties"]) : (core.not({ value: rt.has(input, ["value", "properties"]) }) && core.not({ value: rt.has(input, ["value", "identifier"]) })));
}

/**
 * True when a definition of the kind array has items, and no other definition has items
 *
 * @intent Checks the rule structure-of-an-array
 * @see urn:urn-smith:contract-checking:operation:structure-of-an-array-check
 */
export function structureOfAnArrayCheck(input: DefinitionCheckInputFields): boolean {
  return ((core.equals<string>({ left: rt.variantOf(input.value.type, { string: "name", object: "application" }), right: "name" }) && core.equals<string>({ left: (input.value.type as string), right: "array" })) ? rt.has(input, ["value", "items"]) : core.not({ value: rt.has(input, ["value", "items"]) }));
}

/**
 * True when a definition of the kind map has keys and values, and no other definition has keys or values
 *
 * @intent Checks the rule structure-of-a-map
 * @see urn:urn-smith:contract-checking:operation:structure-of-a-map-check
 */
export function structureOfAMapCheck(input: DefinitionCheckInputFields): boolean {
  return ((core.equals<string>({ left: rt.variantOf(input.value.type, { string: "name", object: "application" }), right: "name" }) && core.equals<string>({ left: (input.value.type as string), right: "map" })) ? (rt.has(input, ["value", "keys"]) && rt.has(input, ["value", "values"])) : (core.not({ value: rt.has(input, ["value", "keys"]) }) && core.not({ value: rt.has(input, ["value", "values"]) })));
}

/**
 * True when a definition of the kind union has variants, and no other definition has variants or tag
 *
 * @intent Checks the rule structure-of-a-union
 * @see urn:urn-smith:contract-checking:operation:structure-of-a-union-check
 */
export function structureOfAUnionCheck(input: DefinitionCheckInputFields): boolean {
  return ((core.equals<string>({ left: rt.variantOf(input.value.type, { string: "name", object: "application" }), right: "name" }) && core.equals<string>({ left: (input.value.type as string), right: "union" })) ? rt.has(input, ["value", "variants"]) : (core.not({ value: rt.has(input, ["value", "variants"]) }) && core.not({ value: rt.has(input, ["value", "tag"]) })));
}

/**
 * The guard of an output entry
 *
 * @intent Reads the guard of the one output that an entry names
 * @see urn:urn-smith:contract-checking:operation:guard-of
 */
export function guardOf(input: OutputEntryInputFields): Guard {
  const output = core.at<core.Entry<Output>>({ list: core.entries<Output>({ map: (input.value as never) }), index: rt.Decimal.of("0") });
  return output.value.when;
}

/**
 * True when the guard is the guard word
 *
 * @intent Tells always and otherwise from a body
 * @see urn:urn-smith:contract-checking:operation:guard-is
 */
export function guardIs(input: GuardWordInputFields): boolean {
  return (core.equals<string>({ left: rt.variantOf(input.guard, { string: "word", object: "body" }), right: "word" }) && core.equals<string>({ left: (input.guard as string), right: input.word }));
}

/**
 * True when the guard is a body
 *
 * @intent Tells a body from a guard word
 * @see urn:urn-smith:contract-checking:operation:guard-is-body
 */
export function guardIsBody(input: GuardInputFields): boolean {
  return core.equals<string>({ left: rt.variantOf(input.value, { string: "word", object: "body" }), right: "body" });
}

/**
 * True when a single output has the guard always, or when each output but the last has a body and the last has otherwise
 *
 * @intent Checks the rule guards-in-order
 * @see urn:urn-smith:contract-checking:operation:guards-in-order-check
 */
export function guardsInOrderCheck(input: OutputsCheckInputFields): boolean {
  return (core.equals<rt.Decimal>({ left: core.size<{ [key: string]: Output }>({ list: (input.value as never) }), right: rt.Decimal.of("1") }) ? guardIs({ guard: guardOf({ value: rt.parseOrFail(OutputEntrySchema, core.at<{ [key: string]: Output }>({ list: (input.value as never), index: rt.Decimal.of("0") }), "urn:urn-smith:contract-checking:operation:guards-in-order-check") }), word: "always" }) : core.all<rt.Decimal>({ list: core.indices<{ [key: string]: Output }>({ list: (input.value as never) }), holds: ({ item: position }) => (core.equals<rt.Decimal>({ left: position, right: core.subtract({ left: core.size<{ [key: string]: Output }>({ list: (input.value as never) }), right: rt.Decimal.of("1") }) }) ? guardIs({ guard: guardOf({ value: rt.parseOrFail(OutputEntrySchema, core.at<{ [key: string]: Output }>({ list: (input.value as never), index: position }), "urn:urn-smith:contract-checking:operation:guards-in-order-check") }), word: "otherwise" }) : guardIsBody({ value: guardOf({ value: rt.parseOrFail(OutputEntrySchema, core.at<{ [key: string]: Output }>({ list: (input.value as never), index: position }), "urn:urn-smith:contract-checking:operation:guards-in-order-check") }) })) }));
}

/**
 * True when the operation has no body, or has exactly one output, named result, with the guard always
 *
 * @intent Checks the rule body-gives-result
 * @see urn:urn-smith:contract-checking:operation:body-gives-result-check
 */
export function bodyGivesResultCheck(input: OperationCheckInputFields): boolean {
  return (core.not({ value: core.equals<string>({ left: rt.variantOf(input.value.body, { string: "none", object: "body" }), right: "body" }) }) || (core.equals<rt.Decimal>({ left: core.size<{ [key: string]: Output }>({ list: (input.value.outputs as never) }), right: rt.Decimal.of("1") }) && (() => { const only = core.at<core.Entry<Output>>({ list: core.entries<Output>({ map: (core.at<{ [key: string]: Output }>({ list: (input.value.outputs as never), index: rt.Decimal.of("0") }) as never) }), index: rt.Decimal.of("0") }); return (core.equals<string>({ left: only.key, right: "result" }) && guardIs({ guard: only.value.when, word: "always" })); })()));
}

/**
 * The URN of the rule that a rule use names
 *
 * @intent Reads the one key of a rule use
 * @see urn:urn-smith:contract-checking:operation:rule-name
 */
export function ruleName(input: RuleUseInputFields): string {
  const named = core.at<core.Entry<ArgumentsOrNone>>({ list: core.entries<ArgumentsOrNone>({ map: (input.value as never) }), index: rt.Decimal.of("0") });
  return named.key;
}

/**
 * True when the rule use names one of the two rule URNs
 *
 * @intent Picks the rule uses of one side of a measure
 * @see urn:urn-smith:contract-checking:operation:is-named
 */
export function isNamed(input: NamedInputFields): boolean {
  const rule = ruleName({ value: input.use });
  return (core.equals<string>({ left: rule, right: input.first }) || core.equals<string>({ left: rule, right: input.second }));
}

/**
 * The number of rule uses that name one of the two rule URNs
 *
 * @intent Counts the bounds of one side of a measure
 * @see urn:urn-smith:contract-checking:operation:named-count
 */
export function namedCount(input: NamedCountInputFields): rt.Decimal {
  return core.count<{ [key: string]: ArgumentsOrNone }>({ list: (input.uses as never), holds: ({ item: use }) => isNamed({ use: rt.parseOrFail(RuleUseSchema, use, "urn:urn-smith:contract-checking:operation:named-count"), first: input.first, second: input.second }) });
}

/**
 * True when the rule uses have at most one lower and one upper bound of each measure
 *
 * @intent Checks the rule one-bound-per-side
 * @see urn:urn-smith:contract-checking:operation:one-bound-per-side-check
 */
export function oneBoundPerSideCheck(input: RuleUsesCheckInputFields): boolean {
  return (core.atMost<rt.Decimal>({ left: namedCount({ uses: input.value, first: "urn:urn-smith:core:rule:at-least-bound", second: "urn:urn-smith:core:rule:more-than-bound" }), right: rt.Decimal.of("1") }) && (core.atMost<rt.Decimal>({ left: namedCount({ uses: input.value, first: "urn:urn-smith:core:rule:at-most-bound", second: "urn:urn-smith:core:rule:less-than-bound" }), right: rt.Decimal.of("1") }) && (core.atMost<rt.Decimal>({ left: namedCount({ uses: input.value, first: "urn:urn-smith:core:rule:at-least-characters", second: "urn:urn-smith:core:rule:at-least-characters" }), right: rt.Decimal.of("1") }) && (core.atMost<rt.Decimal>({ left: namedCount({ uses: input.value, first: "urn:urn-smith:core:rule:at-most-characters", second: "urn:urn-smith:core:rule:at-most-characters" }), right: rt.Decimal.of("1") }) && (core.atMost<rt.Decimal>({ left: namedCount({ uses: input.value, first: "urn:urn-smith:core:rule:at-least-items", second: "urn:urn-smith:core:rule:at-least-items" }), right: rt.Decimal.of("1") }) && (core.atMost<rt.Decimal>({ left: namedCount({ uses: input.value, first: "urn:urn-smith:core:rule:at-most-items", second: "urn:urn-smith:core:rule:at-most-items" }), right: rt.Decimal.of("1") }) && (core.atMost<rt.Decimal>({ left: namedCount({ uses: input.value, first: "urn:urn-smith:core:rule:at-least-entries", second: "urn:urn-smith:core:rule:at-least-entries" }), right: rt.Decimal.of("1") }) && core.atMost<rt.Decimal>({ left: namedCount({ uses: input.value, first: "urn:urn-smith:core:rule:at-most-entries", second: "urn:urn-smith:core:rule:at-most-entries" }), right: rt.Decimal.of("1") }))))))));
}

/**
 * True when the rule use gives the parameter as a number
 *
 * @intent Tells whether a bound can be compared
 * @see urn:urn-smith:contract-checking:operation:has-bound
 */
export function hasBound(input: BoundQueryFields): boolean {
  const named = core.at<core.Entry<ArgumentsOrNone>>({ list: core.entries<ArgumentsOrNone>({ map: (input.use as never) }), index: rt.Decimal.of("0") });
  return (core.equals<string>({ left: rt.variantOf(named.value, { string: "none", object: "some" }), right: "some" }) && (core.hasKey<Argument>({ map: ((named.value as { [key: string]: Argument }) as never), key: input.parameter }) && core.equals<string>({ left: rt.variantOf(core.get<Argument>({ map: ((named.value as { [key: string]: Argument }) as never), key: input.parameter }), { string: "text", number: "number", boolean: "flag", array: "list", object: "map" }), right: "number" })));
}

/**
 * The number that the rule use gives for the parameter. A rule use without it fails
 *
 * @intent Reads the bound of a rule use
 * @see urn:urn-smith:contract-checking:operation:bound-of
 */
export function boundOf(input: BoundQueryFields): rt.Decimal {
  const named = core.at<core.Entry<ArgumentsOrNone>>({ list: core.entries<ArgumentsOrNone>({ map: (input.use as never) }), index: rt.Decimal.of("0") });
  return (core.equals<string>({ left: rt.variantOf(named.value, { string: "none", object: "some" }), right: "some" }) ? (() => { const argument = core.get<Argument>({ map: ((named.value as { [key: string]: Argument }) as never), key: input.parameter }); return (core.equals<string>({ left: rt.variantOf(argument, { string: "text", number: "number", boolean: "flag", array: "list", object: "map" }), right: "number" }) ? (argument as rt.Decimal) : core.fail<rt.Decimal>({ because: "The bound is not a number" })); })() : core.fail<rt.Decimal>({ because: "The rule use has no arguments" }));
}

/**
 * True when both rule uses give their bound, and the lower is at most the upper, or below it when either is exclusive
 *
 * @intent Compares a lower and an upper bound
 * @see urn:urn-smith:contract-checking:operation:in-order
 */
export function inOrder(input: OrderInputFields): boolean {
  return (hasBound({ use: input.low, parameter: input.parameter }) && (hasBound({ use: input.high, parameter: input.parameter }) && (() => { const from = boundOf({ use: input.low, parameter: input.parameter }); const to = boundOf({ use: input.high, parameter: input.parameter }); return ((core.equals<string>({ left: ruleName({ value: input.low }), right: "urn:urn-smith:core:rule:more-than-bound" }) || core.equals<string>({ left: ruleName({ value: input.high }), right: "urn:urn-smith:core:rule:less-than-bound" })) ? core.lessThan<rt.Decimal>({ left: from, right: to }) : core.atMost<rt.Decimal>({ left: from, right: to })); })()));
}

/**
 * True when each lower bound of the measure is at most each upper bound, and below it when either is exclusive
 *
 * @intent Checks the bounds of one measure
 * @see urn:urn-smith:contract-checking:operation:measure-in-order
 */
export function measureInOrder(input: MeasureInputFields): boolean {
  return core.all<{ [key: string]: ArgumentsOrNone }>({ list: core.filter<{ [key: string]: ArgumentsOrNone }>({ list: (input.uses as never), holds: ({ item: candidate }) => isNamed({ use: rt.parseOrFail(RuleUseSchema, candidate, "urn:urn-smith:contract-checking:operation:measure-in-order"), first: input["lower-first"], second: input["lower-second"] }) }), holds: ({ item: low }) => core.all<{ [key: string]: ArgumentsOrNone }>({ list: core.filter<{ [key: string]: ArgumentsOrNone }>({ list: (input.uses as never), holds: ({ item: other }) => isNamed({ use: rt.parseOrFail(RuleUseSchema, other, "urn:urn-smith:contract-checking:operation:measure-in-order"), first: input["upper-first"], second: input["upper-second"] }) }), holds: ({ item: high }) => inOrder({ low: rt.parseOrFail(RuleUseSchema, low, "urn:urn-smith:contract-checking:operation:measure-in-order"), high: rt.parseOrFail(RuleUseSchema, high, "urn:urn-smith:contract-checking:operation:measure-in-order"), parameter: input.parameter }) }) });
}

/**
 * True when each lower bound of each measure is at most its upper bound, and below it when either is exclusive
 *
 * @intent Checks the rule bounds-in-order
 * @see urn:urn-smith:contract-checking:operation:bounds-in-order-check
 */
export function boundsInOrderCheck(input: RuleUsesCheckInputFields): boolean {
  return (measureInOrder({ uses: input.value, "lower-first": "urn:urn-smith:core:rule:at-least-bound", "lower-second": "urn:urn-smith:core:rule:more-than-bound", "upper-first": "urn:urn-smith:core:rule:at-most-bound", "upper-second": "urn:urn-smith:core:rule:less-than-bound", parameter: "bound" }) && (measureInOrder({ uses: input.value, "lower-first": "urn:urn-smith:core:rule:at-least-characters", "lower-second": "urn:urn-smith:core:rule:at-least-characters", "upper-first": "urn:urn-smith:core:rule:at-most-characters", "upper-second": "urn:urn-smith:core:rule:at-most-characters", parameter: "count" }) && (measureInOrder({ uses: input.value, "lower-first": "urn:urn-smith:core:rule:at-least-items", "lower-second": "urn:urn-smith:core:rule:at-least-items", "upper-first": "urn:urn-smith:core:rule:at-most-items", "upper-second": "urn:urn-smith:core:rule:at-most-items", parameter: "count" }) && measureInOrder({ uses: input.value, "lower-first": "urn:urn-smith:core:rule:at-least-entries", "lower-second": "urn:urn-smith:core:rule:at-least-entries", "upper-first": "urn:urn-smith:core:rule:at-most-entries", "upper-second": "urn:urn-smith:core:rule:at-most-entries", parameter: "count" }))));
}

/**
 * True when the read of the path gave no error
 *
 * @intent Checks the rule readable-path
 * @see urn:urn-smith:contract-checking:operation:readable-path-check
 */
export function readablePathCheck(input: ReadResultFields): boolean {
  return core.equals<string>({ left: input.error, right: "" });
}

/**
 * True when no file of the set breaks the rule acyclic-parts
 *
 * @intent Checks the rule acyclic-parts across the whole set
 * @see urn:urn-smith:contract-checking:operation:acyclic-parts-check
 */
export function acyclicPartsCheck(input: SetCheckInputFields): boolean {
  return implementation.acyclicPartsCheck(input);
}

/**
 * True when no file of the set breaks the rule acyclic-uses
 *
 * @intent Checks the rule acyclic-uses across the whole set
 * @see urn:urn-smith:contract-checking:operation:acyclic-uses-check
 */
export function acyclicUsesCheck(input: SetCheckInputFields): boolean {
  return implementation.acyclicUsesCheck(input);
}

/**
 * True when no file of the set breaks the rule listed-place
 *
 * @intent Checks the rule listed-place across the whole set
 * @see urn:urn-smith:contract-checking:operation:listed-place-check
 */
export function listedPlaceCheck(input: SetCheckInputFields): boolean {
  return implementation.listedPlaceCheck(input);
}

/**
 * True when no file of the set breaks the rule block-style
 *
 * @intent Checks the rule block-style across the whole set
 * @see urn:urn-smith:contract-checking:operation:block-style-check
 */
export function blockStyleCheck(input: SetCheckInputFields): boolean {
  return implementation.blockStyleCheck(input);
}

/**
 * True when no file of the set breaks the rule body-form
 *
 * @intent Checks the rule body-form across the whole set
 * @see urn:urn-smith:contract-checking:operation:body-form-check
 */
export function bodyFormCheck(input: SetCheckInputFields): boolean {
  return implementation.bodyFormCheck(input);
}

/**
 * True when no file of the set breaks the rule bound-name
 *
 * @intent Checks the rule bound-name across the whole set
 * @see urn:urn-smith:contract-checking:operation:bound-name-check
 */
export function boundNameCheck(input: SetCheckInputFields): boolean {
  return implementation.boundNameCheck(input);
}

/**
 * True when no file of the set breaks the rule call-arguments
 *
 * @intent Checks the rule call-arguments across the whole set
 * @see urn:urn-smith:contract-checking:operation:call-arguments-check
 */
export function callArgumentsCheck(input: SetCheckInputFields): boolean {
  return implementation.callArgumentsCheck(input);
}

/**
 * True when no file of the set breaks the rule contract-file-name
 *
 * @intent Checks the rule contract-file-name across the whole set
 * @see urn:urn-smith:contract-checking:operation:contract-file-name-check
 */
export function contractFileNameCheck(input: SetCheckInputFields): boolean {
  return implementation.contractFileNameCheck(input);
}

/**
 * True when no file of the set breaks the rule deprecated-part
 *
 * @intent Checks the rule deprecated-part across the whole set
 * @see urn:urn-smith:contract-checking:operation:deprecated-part-check
 */
export function deprecatedPartCheck(input: SetCheckInputFields): boolean {
  return implementation.deprecatedPartCheck(input);
}

/**
 * True when no file of the set breaks the rule distinct-variants
 *
 * @intent Checks the rule distinct-variants across the whole set
 * @see urn:urn-smith:contract-checking:operation:distinct-variants-check
 */
export function distinctVariantsCheck(input: SetCheckInputFields): boolean {
  return implementation.distinctVariantsCheck(input);
}

/**
 * True when no file of the set breaks the rule domain-matches-file
 *
 * @intent Checks the rule domain-matches-file across the whole set
 * @see urn:urn-smith:contract-checking:operation:domain-matches-file-check
 */
export function domainMatchesFileCheck(input: SetCheckInputFields): boolean {
  return implementation.domainMatchesFileCheck(input);
}

/**
 * True when no file of the set breaks the rule finite-definition
 *
 * @intent Checks the rule finite-definition across the whole set
 * @see urn:urn-smith:contract-checking:operation:finite-definition-check
 */
export function finiteDefinitionCheck(input: SetCheckInputFields): boolean {
  return implementation.finiteDefinitionCheck(input);
}

/**
 * True when no file of the set breaks the rule free-domain-name
 *
 * @intent Checks the rule free-domain-name across the whole set
 * @see urn:urn-smith:contract-checking:operation:free-domain-name-check
 */
export function freeDomainNameCheck(input: SetCheckInputFields): boolean {
  return implementation.freeDomainNameCheck(input);
}

/**
 * True when no file of the set breaks the rule free-generated-name
 *
 * @intent Checks the rule free-generated-name across the whole set
 * @see urn:urn-smith:contract-checking:operation:free-generated-name-check
 */
export function freeGeneratedNameCheck(input: SetCheckInputFields): boolean {
  return implementation.freeGeneratedNameCheck(input);
}

/**
 * True when the text does not hold constructor, prototype or __proto__
 *
 * @intent Checks the rule free-key
 * @see urn:urn-smith:contract-checking:operation:free-key-check
 */
export function freeKeyCheck(input: NameCheckInputFields): boolean {
  return core.not({ value: core.matches({ text: input.value, regex: rt.parseOrFail(core.RegexSchema, "(.|\\n|\\r)*(constructor|prototype|__proto__)(.|\\n|\\r)*", "urn:urn-smith:contract-checking:operation:free-key-check") }) });
}

/**
 * True when no file of the set breaks the rule guarded-read
 *
 * @intent Checks the rule guarded-read across the whole set
 * @see urn:urn-smith:contract-checking:operation:guarded-read-check
 */
export function guardedReadCheck(input: SetCheckInputFields): boolean {
  return implementation.guardedReadCheck(input);
}

/**
 * True when no file of the set breaks the rule identified-contract
 *
 * @intent Checks the rule identified-contract across the whole set
 * @see urn:urn-smith:contract-checking:operation:identified-contract-check
 */
export function identifiedContractCheck(input: SetCheckInputFields): boolean {
  return implementation.identifiedContractCheck(input);
}

/**
 * True when no file of the set breaks the rule identifier-property
 *
 * @intent Checks the rule identifier-property across the whole set
 * @see urn:urn-smith:contract-checking:operation:identifier-property-check
 */
export function identifierPropertyCheck(input: SetCheckInputFields): boolean {
  return implementation.identifierPropertyCheck(input);
}

/**
 * True when no file of the set breaks the rule known-part
 *
 * @intent Checks the rule known-part across the whole set
 * @see urn:urn-smith:contract-checking:operation:known-part-check
 */
export function knownPartCheck(input: SetCheckInputFields): boolean {
  return implementation.knownPartCheck(input);
}

/**
 * True when no file of the set breaks the rule known-property
 *
 * @intent Checks the rule known-property across the whole set
 * @see urn:urn-smith:contract-checking:operation:known-property-check
 */
export function knownPropertyCheck(input: SetCheckInputFields): boolean {
  return implementation.knownPropertyCheck(input);
}

/**
 * True when no file of the set breaks the rule listed-contract
 *
 * @intent Checks the rule listed-contract across the whole set
 * @see urn:urn-smith:contract-checking:operation:listed-contract-check
 */
export function listedContractCheck(input: SetCheckInputFields): boolean {
  return implementation.listedContractCheck(input);
}

/**
 * True when no file of the set breaks the rule loaded-contract
 *
 * @intent Checks the rule loaded-contract across the whole set
 * @see urn:urn-smith:contract-checking:operation:loaded-contract-check
 */
export function loadedContractCheck(input: SetCheckInputFields): boolean {
  return implementation.loadedContractCheck(input);
}

/**
 * True when no file of the set breaks the rule message-parameters
 *
 * @intent Checks the rule message-parameters across the whole set
 * @see urn:urn-smith:contract-checking:operation:message-parameters-check
 */
export function messageParametersCheck(input: SetCheckInputFields): boolean {
  return implementation.messageParametersCheck(input);
}

/**
 * True when no file of the set breaks the rule named-contract
 *
 * @intent Checks the rule named-contract across the whole set
 * @see urn:urn-smith:contract-checking:operation:named-contract-check
 */
export function namedContractCheck(input: SetCheckInputFields): boolean {
  return implementation.namedContractCheck(input);
}

/**
 * True when no file of the set breaks the rule one-file-per-contract
 *
 * @intent Checks the rule one-file-per-contract across the whole set
 * @see urn:urn-smith:contract-checking:operation:one-file-per-contract-check
 */
export function oneFilePerContractCheck(input: SetCheckInputFields): boolean {
  return implementation.oneFilePerContractCheck(input);
}

/**
 * True when no file of the set breaks the rule parse-rule-in-core
 *
 * @intent Checks the rule parse-rule-in-core across the whole set
 * @see urn:urn-smith:contract-checking:operation:parse-rule-in-core-check
 */
export function parseRuleInCoreCheck(input: SetCheckInputFields): boolean {
  return implementation.parseRuleInCoreCheck(input);
}

/**
 * True when no file of the set breaks the rule pinned-version
 *
 * @intent Checks the rule pinned-version across the whole set
 * @see urn:urn-smith:contract-checking:operation:pinned-version-check
 */
export function pinnedVersionCheck(input: SetCheckInputFields): boolean {
  return implementation.pinnedVersionCheck(input);
}

/**
 * True when no file of the set breaks the rule plain-decimal
 *
 * @intent Checks the rule plain-decimal across the whole set
 * @see urn:urn-smith:contract-checking:operation:plain-decimal-check
 */
export function plainDecimalCheck(input: SetCheckInputFields): boolean {
  return implementation.plainDecimalCheck(input);
}

/**
 * True when no file of the set breaks the rule right-section
 *
 * @intent Checks the rule right-section across the whole set
 * @see urn:urn-smith:contract-checking:operation:right-section-check
 */
export function rightSectionCheck(input: SetCheckInputFields): boolean {
  return implementation.rightSectionCheck(input);
}

/**
 * True when no file of the set breaks the rule rule-arguments
 *
 * @intent Checks the rule rule-arguments across the whole set
 * @see urn:urn-smith:contract-checking:operation:rule-arguments-check
 */
export function ruleArgumentsCheck(input: SetCheckInputFields): boolean {
  return implementation.ruleArgumentsCheck(input);
}

/**
 * True when no file of the set breaks the rule tagged-variants
 *
 * @intent Checks the rule tagged-variants across the whole set
 * @see urn:urn-smith:contract-checking:operation:tagged-variants-check
 */
export function taggedVariantsCheck(input: SetCheckInputFields): boolean {
  return implementation.taggedVariantsCheck(input);
}

/**
 * True when no file of the set breaks the rule type-arguments-match
 *
 * @intent Checks the rule type-arguments-match across the whole set
 * @see urn:urn-smith:contract-checking:operation:type-arguments-match-check
 */
export function typeArgumentsMatchCheck(input: SetCheckInputFields): boolean {
  return implementation.typeArgumentsMatchCheck(input);
}

/**
 * True when no file of the set breaks the rule type-match
 *
 * @intent Checks the rule type-match across the whole set
 * @see urn:urn-smith:contract-checking:operation:type-match-check
 */
export function typeMatchCheck(input: SetCheckInputFields): boolean {
  return implementation.typeMatchCheck(input);
}

/**
 * True when no file of the set breaks the rule unique-domain
 *
 * @intent Checks the rule unique-domain across the whole set
 * @see urn:urn-smith:contract-checking:operation:unique-domain-check
 */
export function uniqueDomainCheck(input: SetCheckInputFields): boolean {
  return implementation.uniqueDomainCheck(input);
}
