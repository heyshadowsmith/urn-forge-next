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
};

/**
 * No definition has standard rules that together refuse each value
 *
 * @intent Refuses a definition that no value can meet, before a scenario needs one
 * @see urn:urn-smith:contract-checking:rule:satisfiable-definition
 */
export const satisfiableDefinitionRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:satisfiable-definition",
  severity: "error",
  message: ["Must have a value that keeps each of its standard rules"],
};

/**
 * Each name in required-properties is a property of the object
 *
 * @intent Refuses a definition that no value can meet, because it needs a property that it does not allow
 * @see urn:urn-smith:contract-checking:rule:known-property
 */
export const knownPropertyRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:known-property",
  severity: "error",
  message: ["Must be a property of the object"],
};

/**
 * The check of each rule has one output, which is a boolean
 *
 * @intent Keeps a rule from passing each value, because its check gives no answer
 * @see urn:urn-smith:contract-checking:rule:rule-check-gives-boolean
 */
export const ruleCheckGivesBooleanRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:rule-check-gives-boolean",
  severity: "error",
  message: ["Must name an operation whose only output is a boolean"],
};

/**
 * Each folder that the command gets holds a contract file
 *
 * @intent Keeps a folder with no contract from passing as if it had been checked
 * @see urn:urn-smith:contract-checking:rule:contract-in-folder
 */
export const contractInFolderRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:contract-in-folder",
  severity: "error",
  message: ["Must be a folder that holds a contract file"],
};

/**
 * The operation that a guard names takes the same input as the operation of the output, and gives one boolean
 *
 * @intent Keeps the logic that decides an output in an operation of its own, which scenarios can grade
 * @see urn:urn-smith:contract-checking:rule:condition-fits-operation
 */
export const conditionFitsOperationRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:condition-fits-operation",
  severity: "error",
  message: ["Must name an operation that takes the same input and gives one boolean"],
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
};

/**
 * Each object has the rule required-properties, with each property that it always has, or with none
 *
 * @intent Shows that a property is optional until required-properties names it, before an app is built on it
 * @see urn:urn-smith:contract-checking:rule:stated-required-properties
 */
export const statedRequiredPropertiesRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:stated-required-properties",
  severity: "warning",
  message: ["Must say which properties are required, because a property is optional until required-properties names it"],
};

/**
 * Each pattern of a rule use is an I-Regexp (RFC 9485) with at most 2000 steps, no ^ at its start and no $ at its end
 *
 * @intent Keeps each pattern the same in every language, and its match fast
 * @see urn:urn-smith:contract-checking:rule:i-regexp-pattern
 */
export const iRegexpPatternRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:i-regexp-pattern",
  severity: "error",
  message: ["Must be an I-Regexp (RFC 9485) with at most 2000 steps"],
};

/**
 * The keys of each map are string, or a definition that narrows string
 *
 * @intent Keeps each entry of a map, because the keys of a JSON object are texts
 * @see urn:urn-smith:contract-checking:rule:string-keys
 */
export const stringKeysRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:string-keys",
  severity: "error",
  message: ["Must be string, or a definition that narrows string"],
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
};

/**
 * No definition reaches itself through a definition that has a type parameter and narrows another one or is a union
 *
 * @intent Refuses a type that would not compile
 * @see urn:urn-smith:contract-checking:rule:no-cycle-through-generic
 */
export const noCycleThroughGenericRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:no-cycle-through-generic",
  severity: "error",
  message: ["Must not lead back to itself through a definition that has a type parameter and narrows another one or is a union"],
};

/**
 * No domain has the name of a file that URN Smith ships, such as case-folding
 *
 * @intent Keeps generate code from writing the file of a domain over a file that it ships
 * @see urn:urn-smith:contract-checking:rule:free-domain-name
 */
export const freeDomainNameRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:free-domain-name",
  severity: "error",
  message: ["Must not be the name of a file that URN Smith ships, such as case-folding"],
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
};

/**
 * The guards of the outputs are in order: always for a single output, and otherwise the URN of an operation for each output but the last, which has otherwise
 *
 * @intent Makes exactly one output apply to each input
 * @see urn:urn-smith:contract-checking:rule:guards-in-order
 */
export const guardsInOrderRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:guards-in-order",
  severity: "error",
  message: ["A single output has the guard always; with more, each names an operation and only the last has otherwise"],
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
};

/**
 * The failure message of a rule names in braces only parameters of the rule
 *
 * @intent Fills each name in braces from the rule use
 * @see urn:urn-smith:contract-checking:rule:message-parameters
 */
export const messageParametersRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:message-parameters",
  severity: "error",
  message: ["Must name in braces only parameters of the rule"],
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
  message: ["Must not be a kind or one of none, always, otherwise and any"],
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
};

/**
 * Only the core and scenario-checking contracts of URN Smith hold a rule with no check and no places
 *
 * @intent Keeps the rules that the parse or a command enforces in the contracts of URN Smith, so each other rule has a check that a scenario can grade
 * @see urn:urn-smith:contract-checking:rule:parse-rule-in-core
 */
export const parseRuleInCoreRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:parse-rule-in-core",
  severity: "error",
  message: ["Must have a check and places, since only the core holds rules that the parse enforces"],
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
};

/**
 * Each number is written in its shortest plain form, and a version is no number
 *
 * @intent Reads each number exactly, the same way in every target
 * @see urn:urn-smith:contract-checking:rule:plain-decimal
 */
export const plainDecimalRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:plain-decimal",
  severity: "error",
  message: ["Must be digits with an optional minus and fraction, in the shortest form, with at most 100000 digits"],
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
  message: ["A union needs variants, and only a union has variants"],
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
};

/**
 * Each variant of a union is an object with no property kind
 *
 * @intent Lets the tag kind name the variant of each value
 * @see urn:urn-smith:contract-checking:rule:tagged-variants
 */
export const taggedVariantsRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:tagged-variants",
  severity: "error",
  message: ["Must be an object with no property kind, because the union writes the name of the variant there"],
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
};

/**
 * Each type that is not the type of a definition is string, decimal, boolean, a type parameter or a definition
 *
 * @intent Keeps an object, an array, a map or a union from having no structure
 * @see urn:urn-smith:contract-checking:rule:type-with-structure
 */
export const typeWithStructureRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:type-with-structure",
  severity: "error",
  message: ["Must not be object, array, map or union alone, because only a definition says what is in it"],
};

/**
 * Each contract file is YAML with no error
 *
 * @intent Finds a wrong indent, a missing quote or a second entry of one name before any other rule
 * @see urn:urn-smith:contract-checking:rule:valid-yaml
 */
export const validYamlRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:valid-yaml",
  severity: "error",
  message: ["Must be YAML that can be read"],
};

/**
 * No two contracts of the set have the same domain
 *
 * @intent Keeps generate code from writing the files of two contracts to the same names
 * @see urn:urn-smith:contract-checking:rule:unique-domain
 */
export const uniqueDomainRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:unique-domain",
  severity: "error",
  message: ["Must be a domain that no other contract of the set has"],
};

/**
 * The state property of each lifecycle is a required property of its subject, and its type has the rule one-of-choices
 *
 * @intent Gives each lifecycle a fixed list of states, which the contract writes only once
 * @see urn:urn-smith:contract-checking:rule:state-property-with-choices
 */
export const statePropertyWithChoicesRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:state-property-with-choices",
  severity: "error",
  message: ["Must be a required property of the subject whose type has the rule one-of-choices"],
};

/**
 * Each state that a lifecycle names is one of the choices of its state property
 *
 * @intent Refuses a state that no value can have
 * @see urn:urn-smith:contract-checking:rule:known-state
 */
export const knownStateRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:known-state",
  severity: "error",
  message: ["Must be one of the choices of the state property"],
};

/**
 * Transitions lead from an initial state to each choice of the state property
 *
 * @intent Refuses a state that no value can get to
 * @see urn:urn-smith:contract-checking:rule:reachable-state
 */
export const reachableStateRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:reachable-state",
  severity: "error",
  message: ["Must have transitions that lead from an initial state to each state"],
};

/**
 * No transition leads from a final state
 *
 * @intent Keeps a value in a final state for good
 * @see urn:urn-smith:contract-checking:rule:no-transition-from-final
 */
export const noTransitionFromFinalRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:no-transition-from-final",
  severity: "error",
  message: ["Must not be a final state"],
};

/**
 * Transitions lead from each state to a final state, and a transition leaves each state when final is none
 *
 * @intent Refuses a state that a value can never leave, when the contract does not say so
 * @see urn:urn-smith:contract-checking:rule:path-to-final-state
 */
export const pathToFinalStateRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:path-to-final-state",
  severity: "error",
  message: ["Must have transitions that lead from each state to a final state"],
};

/**
 * The operation of each transition takes the subject of the lifecycle and gives it back
 *
 * @intent Lets a check compare the state before the operation with the state after it
 * @see urn:urn-smith:contract-checking:rule:subject-in-and-out
 */
export const subjectInAndOutRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:subject-in-and-out",
  severity: "error",
  message: ["Must take the subject of the lifecycle and give it back"],
};

/**
 * No operation has two entries in one lifecycle that lead from the same state
 *
 * @intent Gives each operation one list of next states for each state
 * @see urn:urn-smith:contract-checking:rule:one-entry-per-from-state
 */
export const oneEntryPerFromStateRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:one-entry-per-from-state",
  severity: "error",
  message: ["Must not name a state that an earlier entry of the same operation has"],
};

/**
 * Each operation that takes the subject of a lifecycle and gives it back is in the transitions of a lifecycle of that subject
 *
 * @intent Keeps an operation from changing a state while no lifecycle tells about it
 * @see urn:urn-smith:contract-checking:rule:operation-in-transitions
 */
export const operationInTransitionsRule: rt.Rule = {
  urn: "urn:urn-smith:contract-checking:rule:operation-in-transitions",
  severity: "error",
  message: ["Must have each operation that takes the subject and gives it back"],
};

/**
 * The owner of a contract, such as acme
 *
 * @intent Keeps the URNs of two owners apart
 * @see urn:urn-smith:contract-checking:definition:namespace
 */
export type Namespace = string & v.Brand<"urn:urn-smith:contract-checking:definition:namespace">;

/** The owner of a contract, such as acme, before URN Smith checks it */
export type UncheckedNamespace = string & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:namespace">>;

/**
 * The owner of a contract, such as acme
 *
 * @intent Keeps the URNs of two owners apart
 * @see urn:urn-smith:contract-checking:definition:namespace
 */
export const NamespaceSchema: v.GenericSchema<unknown, Namespace> = rt.define<Namespace>("urn:urn-smith:contract-checking:definition:namespace", rt.string(), rt.ruleCheck(core.atLeastCharactersRule, core.atLeastCharactersCheck$, { count: rt.Decimal.of("2") }), rt.ruleCheck(core.atMostCharactersRule, core.atMostCharactersCheck$, { count: rt.Decimal.of("32") }), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck$, { pattern: "[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }), rt.ruleCheck(freeKeyRule, freeKeyCheck$, {}));

/**
 * A name of lowercase words joined by hyphens
 *
 * @intent Names a domain, a property, a variant or an output the same way everywhere
 * @see urn:urn-smith:contract-checking:definition:name
 */
export type Name = string & v.Brand<"urn:urn-smith:contract-checking:definition:name">;

/** A name of lowercase words joined by hyphens, before URN Smith checks it */
export type UncheckedName = string & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:name">>;

/**
 * A name of lowercase words joined by hyphens
 *
 * @intent Names a domain, a property, a variant or an output the same way everywhere
 * @see urn:urn-smith:contract-checking:definition:name
 */
export const NameSchema: v.GenericSchema<unknown, Name> = rt.define<Name>("urn:urn-smith:contract-checking:definition:name", rt.string(), rt.ruleCheck(core.atMostCharactersRule, core.atMostCharactersCheck$, { count: rt.Decimal.of("63") }), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck$, { pattern: "[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }), rt.ruleCheck(freeKeyRule, freeKeyCheck$, {}));

/**
 * A semantic version of three whole numbers, such as 1.2.0
 *
 * @intent Lets a contract pin the version of each contract it uses
 * @see urn:urn-smith:contract-checking:definition:version
 */
export type Version = string & v.Brand<"urn:urn-smith:contract-checking:definition:version">;

/** A semantic version of three whole numbers, such as 1.2.0, before URN Smith checks it */
export type UncheckedVersion = string & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:version">>;

/**
 * A semantic version of three whole numbers, such as 1.2.0
 *
 * @intent Lets a contract pin the version of each contract it uses
 * @see urn:urn-smith:contract-checking:definition:version
 */
export const VersionSchema: v.GenericSchema<unknown, Version> = rt.define<Version>("urn:urn-smith:contract-checking:definition:version", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck$, { pattern: "(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)" }));

/**
 * One line of text that is not blank
 *
 * @intent Holds a description, an intent or a message
 * @see urn:urn-smith:contract-checking:definition:text
 */
export type Text = string & v.Brand<"urn:urn-smith:contract-checking:definition:text">;

/** One line of text that is not blank, before URN Smith checks it */
export type UncheckedText = string & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:text">>;

/**
 * One line of text that is not blank
 *
 * @intent Holds a description, an intent or a message
 * @see urn:urn-smith:contract-checking:definition:text
 */
export const TextSchema: v.GenericSchema<unknown, Text> = rt.define<Text>("urn:urn-smith:contract-checking:definition:text", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck$, { pattern: "[^\\n\\r]*[^ \\t\\n\\r][^\\n\\r]*" }));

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

/** The header of a contract: its name, its version and what it is for, before URN Smith checks it */
export type UncheckedContractHeader = {
  namespace: UncheckedNamespace;
  domain: UncheckedName;
  version: UncheckedVersion;
  description: UncheckedText;
  intent: UncheckedText;
};

/**
 * The header of a contract: its name, its version and what it is for
 *
 * @intent Names the contract and says why it exists
 * @see urn:urn-smith:contract-checking:definition:contract-header
 */
export const ContractHeaderSchema: v.GenericSchema<unknown, ContractHeader> = rt.define<ContractHeader>("urn:urn-smith:contract-checking:definition:contract-header", rt.object({ namespace: NamespaceSchema, domain: NameSchema, version: VersionSchema, description: TextSchema, intent: TextSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["namespace", "domain", "version", "description", "intent"] }));

/**
 * The URN of a contract, such as urn:acme:billing
 *
 * @intent Names a contract in uses or in identifies
 * @see urn:urn-smith:contract-checking:definition:contract-urn
 */
export type ContractUrn = string & v.Brand<"urn:urn-smith:contract-checking:definition:contract-urn">;

/** The URN of a contract, such as urn:acme:billing, before URN Smith checks it */
export type UncheckedContractUrn = string & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:contract-urn">>;

/**
 * The URN of a contract, such as urn:acme:billing
 *
 * @intent Names a contract in uses or in identifies
 * @see urn:urn-smith:contract-checking:definition:contract-urn
 */
export const ContractUrnSchema: v.GenericSchema<unknown, ContractUrn> = rt.define<ContractUrn>("urn:urn-smith:contract-checking:definition:contract-urn", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck$, { pattern: "urn:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }));

/**
 * The version of each contract that this contract uses, by its URN
 *
 * @intent Pins each contract whose parts this contract names
 * @see urn:urn-smith:contract-checking:definition:uses
 */
export type Uses = { [key: string]: Version } & v.Brand<"urn:urn-smith:contract-checking:definition:uses">;

/** The version of each contract that this contract uses, by its URN, before URN Smith checks it */
export type UncheckedUses = { [key: string]: UncheckedVersion };

/**
 * The version of each contract that this contract uses, by its URN
 *
 * @intent Pins each contract whose parts this contract names
 * @see urn:urn-smith:contract-checking:definition:uses
 */
export const UsesSchema: v.GenericSchema<unknown, Uses> = rt.define<Uses>("urn:urn-smith:contract-checking:definition:uses", rt.map(ContractUrnSchema, VersionSchema));

/**
 * The name of a definition, a rule or an operation, which is not a kind or a reserved word
 *
 * @intent Names a part so that its URN never reads as a kind or a word of the language
 * @see urn:urn-smith:contract-checking:definition:part-name
 */
export type PartName = string & v.Brand<"urn:urn-smith:contract-checking:definition:part-name">;

/** The name of a definition, a rule or an operation, which is not a kind or a reserved word, before URN Smith checks it */
export type UncheckedPartName = string & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:part-name">>;

/**
 * The name of a definition, a rule or an operation, which is not a kind or a reserved word
 *
 * @intent Names a part so that its URN never reads as a kind or a word of the language
 * @see urn:urn-smith:contract-checking:definition:part-name
 */
export const PartNameSchema: v.GenericSchema<unknown, PartName> = rt.define<PartName>("urn:urn-smith:contract-checking:definition:part-name", rt.string(), rt.ruleCheck(core.atMostCharactersRule, core.atMostCharactersCheck$, { count: rt.Decimal.of("63") }), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck$, { pattern: "[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }), rt.ruleCheck(notReservedRule, notReservedCheck$, {}));

/**
 * A kind, a type parameter, or the URN of a definition
 *
 * @intent Names a type in a type expression
 * @see urn:urn-smith:contract-checking:definition:type-name
 */
export type TypeName = string & v.Brand<"urn:urn-smith:contract-checking:definition:type-name">;

/** A kind, a type parameter, or the URN of a definition, before URN Smith checks it */
export type UncheckedTypeName = string & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:type-name">>;

/**
 * A kind, a type parameter, or the URN of a definition
 *
 * @intent Names a type in a type expression
 * @see urn:urn-smith:contract-checking:definition:type-name
 */
export const TypeNameSchema: v.GenericSchema<unknown, TypeName> = rt.define<TypeName>("urn:urn-smith:contract-checking:definition:type-name", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck$, { pattern: "[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*|urn:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:(definition|rule|operation):[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }));

/**
 * A type that is only a name
 *
 * @intent Types a place with a kind, a type parameter or a definition
 * @see urn:urn-smith:contract-checking:definition:named-type
 */
export type NamedTypeFields = {
  name: TypeName;
};

/**
 * A type that is only a name
 *
 * @intent Types a place with a kind, a type parameter or a definition
 * @see urn:urn-smith:contract-checking:definition:named-type
 */
export type NamedType = NamedTypeFields & v.Brand<"urn:urn-smith:contract-checking:definition:named-type">;

/** A type that is only a name, before URN Smith checks it */
export type UncheckedNamedType = {
  name: UncheckedTypeName;
};

/**
 * A type that is only a name
 *
 * @intent Types a place with a kind, a type parameter or a definition
 * @see urn:urn-smith:contract-checking:definition:named-type
 */
export const NamedTypeSchema: v.GenericSchema<unknown, NamedType> = rt.define<NamedType>("urn:urn-smith:contract-checking:definition:named-type", rt.object({ name: TypeNameSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["name"] }));

/**
 * The type argument of each type parameter, by its name
 *
 * @intent Fills in each type parameter of a definition
 * @see urn:urn-smith:contract-checking:definition:type-arguments
 */
export type TypeArguments = { [key: string]: TypeExpression } & v.Brand<"urn:urn-smith:contract-checking:definition:type-arguments">;

/** The type argument of each type parameter, by its name, before URN Smith checks it */
export type UncheckedTypeArguments = { [key: string]: UncheckedTypeExpression };

/**
 * The type argument of each type parameter, by its name
 *
 * @intent Fills in each type parameter of a definition
 * @see urn:urn-smith:contract-checking:definition:type-arguments
 */
export const TypeArgumentsSchema: v.GenericSchema<unknown, TypeArguments> = rt.define<TypeArguments>("urn:urn-smith:contract-checking:definition:type-arguments", rt.map(TypeNameSchema, v.lazy(() => TypeExpressionSchema)));

/**
 * A definition with type parameters, applied to its type arguments
 *
 * @intent Names a type such as a list of decimals
 * @see urn:urn-smith:contract-checking:definition:type-application
 */
export type TypeApplication = { [key: string]: TypeArguments } & v.Brand<"urn:urn-smith:contract-checking:definition:type-application">;

/** A definition with type parameters, applied to its type arguments, before URN Smith checks it */
export type UncheckedTypeApplication = { [key: string]: UncheckedTypeArguments };

/**
 * A definition with type parameters, applied to its type arguments
 *
 * @intent Names a type such as a list of decimals
 * @see urn:urn-smith:contract-checking:definition:type-application
 */
export const TypeApplicationSchema: v.GenericSchema<unknown, TypeApplication> = rt.define<TypeApplication>("urn:urn-smith:contract-checking:definition:type-application", rt.map(TypeNameSchema, TypeArgumentsSchema), rt.ruleCheck(oneEntryRule, oneEntryCheck$, {}));

/**
 * A type that gives a definition its type arguments
 *
 * @intent Types a place with a definition that has type parameters
 * @see urn:urn-smith:contract-checking:definition:applied-type
 */
export type AppliedTypeFields = {
  application: TypeApplication;
};

/**
 * A type that gives a definition its type arguments
 *
 * @intent Types a place with a definition that has type parameters
 * @see urn:urn-smith:contract-checking:definition:applied-type
 */
export type AppliedType = AppliedTypeFields & v.Brand<"urn:urn-smith:contract-checking:definition:applied-type">;

/** A type that gives a definition its type arguments, before URN Smith checks it */
export type UncheckedAppliedType = {
  application: UncheckedTypeApplication;
};

/**
 * A type that gives a definition its type arguments
 *
 * @intent Types a place with a definition that has type parameters
 * @see urn:urn-smith:contract-checking:definition:applied-type
 */
export const AppliedTypeSchema: v.GenericSchema<unknown, AppliedType> = rt.define<AppliedType>("urn:urn-smith:contract-checking:definition:applied-type", rt.object({ application: TypeApplicationSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["application"] }));

/**
 * A type: a name, or a definition applied to its type arguments
 *
 * @intent Types a property, an item, an input, an output or a type parameter
 * @see urn:urn-smith:contract-checking:definition:type-expression
 */
export type TypeExpression = (({ kind: "named" } & NamedType) | ({ kind: "applied" } & AppliedType)) & v.Brand<"urn:urn-smith:contract-checking:definition:type-expression">;

/** A type: a name, or a definition applied to its type arguments, before URN Smith checks it */
export type UncheckedTypeExpression = (({ kind: "named" } & UncheckedNamedType) | ({ kind: "applied" } & UncheckedAppliedType));

/**
 * A type: a name, or a definition applied to its type arguments
 *
 * @intent Types a property, an item, an input, an output or a type parameter
 * @see urn:urn-smith:contract-checking:definition:type-expression
 */
export const TypeExpressionSchema: v.GenericSchema<unknown, TypeExpression> = rt.define<TypeExpression>("urn:urn-smith:contract-checking:definition:type-expression", rt.unionByTag("kind", { named: NamedTypeSchema, applied: AppliedTypeSchema }));

/**
 * One of the seven kinds of value
 *
 * @intent Names the kind of a definition or of a place
 * @see urn:urn-smith:contract-checking:definition:kind
 */
export type Kind = string & v.Brand<"urn:urn-smith:contract-checking:definition:kind">;

/** One of the seven kinds of value, before URN Smith checks it */
export type UncheckedKind = string & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:kind">>;

/**
 * One of the seven kinds of value
 *
 * @intent Names the kind of a definition or of a place
 * @see urn:urn-smith:contract-checking:definition:kind
 */
export const KindSchema: v.GenericSchema<unknown, Kind> = rt.define<Kind>("urn:urn-smith:contract-checking:definition:kind", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["boolean", "decimal", "string", "object", "array", "map", "union"] }));

/**
 * The kinds that a type parameter allows, each at most once, and all seven for any
 *
 * @intent Lists the kinds that a type parameter allows
 * @see urn:urn-smith:contract-checking:definition:kinds
 */
export type Kinds = Kind[] & v.Brand<"urn:urn-smith:contract-checking:definition:kinds">;

/** The kinds that a type parameter allows, each at most once, and all seven for any, before URN Smith checks it */
export type UncheckedKinds = UncheckedKind[] & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:kinds">>;

/**
 * The kinds that a type parameter allows, each at most once, and all seven for any
 *
 * @intent Lists the kinds that a type parameter allows
 * @see urn:urn-smith:contract-checking:definition:kinds
 */
export const KindsSchema: v.GenericSchema<unknown, Kinds> = rt.define<Kinds>("urn:urn-smith:contract-checking:definition:kinds", rt.list(KindSchema), rt.ruleCheck(core.atLeastItemsRule, core.atLeastItemsCheck$, { count: rt.Decimal.of("1") }), rt.ruleCheck(core.distinctItemsRule, core.distinctItemsCheck$, {}));

/**
 * The type parameters of a part, each with the kinds it allows
 *
 * @intent Lets one part work on values of more than one type
 * @see urn:urn-smith:contract-checking:definition:type-parameters
 */
export type TypeParameters = { [key: string]: Kinds } & v.Brand<"urn:urn-smith:contract-checking:definition:type-parameters">;

/** The type parameters of a part, each with the kinds it allows, before URN Smith checks it */
export type UncheckedTypeParameters = { [key: string]: UncheckedKinds };

/**
 * The type parameters of a part, each with the kinds it allows
 *
 * @intent Lets one part work on values of more than one type
 * @see urn:urn-smith:contract-checking:definition:type-parameters
 */
export const TypeParametersSchema: v.GenericSchema<unknown, TypeParameters> = rt.define<TypeParameters>("urn:urn-smith:contract-checking:definition:type-parameters", rt.map(PartNameSchema, KindsSchema));

/**
 * The type of each property of an object, by its name
 *
 * @intent Declares what an object holds
 * @see urn:urn-smith:contract-checking:definition:properties
 */
export type Properties = { [key: string]: TypeExpression } & v.Brand<"urn:urn-smith:contract-checking:definition:properties">;

/** The type of each property of an object, by its name, before URN Smith checks it */
export type UncheckedProperties = { [key: string]: UncheckedTypeExpression };

/**
 * The type of each property of an object, by its name
 *
 * @intent Declares what an object holds
 * @see urn:urn-smith:contract-checking:definition:properties
 */
export const PropertiesSchema: v.GenericSchema<unknown, Properties> = rt.define<Properties>("urn:urn-smith:contract-checking:definition:properties", rt.map(NameSchema, TypeExpressionSchema), rt.ruleCheck(core.atLeastEntriesRule, core.atLeastEntriesCheck$, { count: rt.Decimal.of("1") }));

/**
 * The type of each variant of a union, by its name
 *
 * @intent Declares the values that a union may hold
 * @see urn:urn-smith:contract-checking:definition:variants
 */
export type Variants = { [key: string]: TypeExpression } & v.Brand<"urn:urn-smith:contract-checking:definition:variants">;

/** The type of each variant of a union, by its name, before URN Smith checks it */
export type UncheckedVariants = { [key: string]: UncheckedTypeExpression };

/**
 * The type of each variant of a union, by its name
 *
 * @intent Declares the values that a union may hold
 * @see urn:urn-smith:contract-checking:definition:variants
 */
export const VariantsSchema: v.GenericSchema<unknown, Variants> = rt.define<Variants>("urn:urn-smith:contract-checking:definition:variants", rt.map(NameSchema, TypeExpressionSchema), rt.ruleCheck(core.atLeastEntriesRule, core.atLeastEntriesCheck$, { count: rt.Decimal.of("2") }));

/**
 * The URN of a definition, a rule or an operation
 *
 * @intent Names a part of this contract or of a contract it uses
 * @see urn:urn-smith:contract-checking:definition:part-urn
 */
export type PartUrn = string & v.Brand<"urn:urn-smith:contract-checking:definition:part-urn">;

/** The URN of a definition, a rule or an operation, before URN Smith checks it */
export type UncheckedPartUrn = string & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:part-urn">>;

/**
 * The URN of a definition, a rule or an operation
 *
 * @intent Names a part of this contract or of a contract it uses
 * @see urn:urn-smith:contract-checking:definition:part-urn
 */
export const PartUrnSchema: v.GenericSchema<unknown, PartUrn> = rt.define<PartUrn>("urn:urn-smith:contract-checking:definition:part-urn", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck$, { pattern: "urn:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:(definition|rule|operation):[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }));

/**
 * An argument that is a text
 *
 * @intent Holds a text such as a pattern
 * @see urn:urn-smith:contract-checking:definition:text-argument
 */
export type TextArgumentFields = {
  value: string;
};

/**
 * An argument that is a text
 *
 * @intent Holds a text such as a pattern
 * @see urn:urn-smith:contract-checking:definition:text-argument
 */
export type TextArgument = TextArgumentFields & v.Brand<"urn:urn-smith:contract-checking:definition:text-argument">;

/** An argument that is a text, before URN Smith checks it */
export type UncheckedTextArgument = {
  value: string;
};

/**
 * An argument that is a text
 *
 * @intent Holds a text such as a pattern
 * @see urn:urn-smith:contract-checking:definition:text-argument
 */
export const TextArgumentSchema: v.GenericSchema<unknown, TextArgument> = rt.define<TextArgument>("urn:urn-smith:contract-checking:definition:text-argument", rt.object({ value: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

/**
 * An argument that is a number
 *
 * @intent Holds a number such as a bound
 * @see urn:urn-smith:contract-checking:definition:number-argument
 */
export type NumberArgumentFields = {
  value: rt.Decimal;
};

/**
 * An argument that is a number
 *
 * @intent Holds a number such as a bound
 * @see urn:urn-smith:contract-checking:definition:number-argument
 */
export type NumberArgument = NumberArgumentFields & v.Brand<"urn:urn-smith:contract-checking:definition:number-argument">;

/** An argument that is a number, before URN Smith checks it */
export type UncheckedNumberArgument = {
  value: rt.Decimal;
};

/**
 * An argument that is a number
 *
 * @intent Holds a number such as a bound
 * @see urn:urn-smith:contract-checking:definition:number-argument
 */
export const NumberArgumentSchema: v.GenericSchema<unknown, NumberArgument> = rt.define<NumberArgument>("urn:urn-smith:contract-checking:definition:number-argument", rt.object({ value: rt.decimal() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

/**
 * An argument that is a boolean
 *
 * @intent Holds a yes or a no
 * @see urn:urn-smith:contract-checking:definition:flag-argument
 */
export type FlagArgumentFields = {
  value: boolean;
};

/**
 * An argument that is a boolean
 *
 * @intent Holds a yes or a no
 * @see urn:urn-smith:contract-checking:definition:flag-argument
 */
export type FlagArgument = FlagArgumentFields & v.Brand<"urn:urn-smith:contract-checking:definition:flag-argument">;

/** An argument that is a boolean, before URN Smith checks it */
export type UncheckedFlagArgument = {
  value: boolean;
};

/**
 * An argument that is a boolean
 *
 * @intent Holds a yes or a no
 * @see urn:urn-smith:contract-checking:definition:flag-argument
 */
export const FlagArgumentSchema: v.GenericSchema<unknown, FlagArgument> = rt.define<FlagArgument>("urn:urn-smith:contract-checking:definition:flag-argument", rt.object({ value: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

/**
 * An argument as a list
 *
 * @intent Holds a list such as the choices of one-of-choices
 * @see urn:urn-smith:contract-checking:definition:argument-list
 */
export type ArgumentList = Argument[] & v.Brand<"urn:urn-smith:contract-checking:definition:argument-list">;

/** An argument as a list, before URN Smith checks it */
export type UncheckedArgumentList = UncheckedArgument[] & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:argument-list">>;

/**
 * An argument as a list
 *
 * @intent Holds a list such as the choices of one-of-choices
 * @see urn:urn-smith:contract-checking:definition:argument-list
 */
export const ArgumentListSchema: v.GenericSchema<unknown, ArgumentList> = rt.define<ArgumentList>("urn:urn-smith:contract-checking:definition:argument-list", rt.list(v.lazy(() => ArgumentSchema)));

/**
 * An argument that is a list
 *
 * @intent Holds a list such as the choices of one-of-choices
 * @see urn:urn-smith:contract-checking:definition:list-argument
 */
export type ListArgumentFields = {
  items: ArgumentList;
};

/**
 * An argument that is a list
 *
 * @intent Holds a list such as the choices of one-of-choices
 * @see urn:urn-smith:contract-checking:definition:list-argument
 */
export type ListArgument = ListArgumentFields & v.Brand<"urn:urn-smith:contract-checking:definition:list-argument">;

/** An argument that is a list, before URN Smith checks it */
export type UncheckedListArgument = {
  items: UncheckedArgumentList;
};

/**
 * An argument that is a list
 *
 * @intent Holds a list such as the choices of one-of-choices
 * @see urn:urn-smith:contract-checking:definition:list-argument
 */
export const ListArgumentSchema: v.GenericSchema<unknown, ListArgument> = rt.define<ListArgument>("urn:urn-smith:contract-checking:definition:list-argument", rt.object({ items: ArgumentListSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["items"] }));

/**
 * An argument that is a map
 *
 * @intent Holds an argument for each name
 * @see urn:urn-smith:contract-checking:definition:map-argument
 */
export type MapArgumentFields = {
  entries: Arguments;
};

/**
 * An argument that is a map
 *
 * @intent Holds an argument for each name
 * @see urn:urn-smith:contract-checking:definition:map-argument
 */
export type MapArgument = MapArgumentFields & v.Brand<"urn:urn-smith:contract-checking:definition:map-argument">;

/** An argument that is a map, before URN Smith checks it */
export type UncheckedMapArgument = {
  entries: UncheckedArguments;
};

/**
 * An argument that is a map
 *
 * @intent Holds an argument for each name
 * @see urn:urn-smith:contract-checking:definition:map-argument
 */
export const MapArgumentSchema: v.GenericSchema<unknown, MapArgument> = rt.define<MapArgument>("urn:urn-smith:contract-checking:definition:map-argument", rt.object({ entries: v.lazy(() => ArgumentsSchema) }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["entries"] }));

/**
 * An argument: a text, a number, a boolean, a list or a map
 *
 * @intent Holds one value that a rule use gives
 * @see urn:urn-smith:contract-checking:definition:argument
 */
export type Argument = (({ kind: "text" } & TextArgument) | ({ kind: "number" } & NumberArgument) | ({ kind: "flag" } & FlagArgument) | ({ kind: "list" } & ListArgument) | ({ kind: "map" } & MapArgument)) & v.Brand<"urn:urn-smith:contract-checking:definition:argument">;

/** An argument: a text, a number, a boolean, a list or a map, before URN Smith checks it */
export type UncheckedArgument = (({ kind: "text" } & UncheckedTextArgument) | ({ kind: "number" } & UncheckedNumberArgument) | ({ kind: "flag" } & UncheckedFlagArgument) | ({ kind: "list" } & UncheckedListArgument) | ({ kind: "map" } & UncheckedMapArgument));

/**
 * An argument: a text, a number, a boolean, a list or a map
 *
 * @intent Holds one value that a rule use gives
 * @see urn:urn-smith:contract-checking:definition:argument
 */
export const ArgumentSchema: v.GenericSchema<unknown, Argument> = rt.define<Argument>("urn:urn-smith:contract-checking:definition:argument", rt.unionByTag("kind", { text: TextArgumentSchema, number: NumberArgumentSchema, flag: FlagArgumentSchema, list: ListArgumentSchema, map: MapArgumentSchema }));

/**
 * The argument of each parameter, by its name
 *
 * @intent Gives a rule the values that its check needs
 * @see urn:urn-smith:contract-checking:definition:arguments
 */
export type Arguments = { [key: string]: Argument } & v.Brand<"urn:urn-smith:contract-checking:definition:arguments">;

/** The argument of each parameter, by its name, before URN Smith checks it */
export type UncheckedArguments = { [key: string]: UncheckedArgument };

/**
 * The argument of each parameter, by its name
 *
 * @intent Gives a rule the values that its check needs
 * @see urn:urn-smith:contract-checking:definition:arguments
 */
export const ArgumentsSchema: v.GenericSchema<unknown, Arguments> = rt.define<Arguments>("urn:urn-smith:contract-checking:definition:arguments", rt.map(NameSchema, ArgumentSchema));

/**
 * One rule, by its URN, with its arguments
 *
 * @intent Applies a rule with the values that its check needs
 * @see urn:urn-smith:contract-checking:definition:rule-use
 */
export type RuleUse = { [key: string]: Arguments } & v.Brand<"urn:urn-smith:contract-checking:definition:rule-use">;

/** One rule, by its URN, with its arguments, before URN Smith checks it */
export type UncheckedRuleUse = { [key: string]: UncheckedArguments };

/**
 * One rule, by its URN, with its arguments
 *
 * @intent Applies a rule with the values that its check needs
 * @see urn:urn-smith:contract-checking:definition:rule-use
 */
export const RuleUseSchema: v.GenericSchema<unknown, RuleUse> = rt.define<RuleUse>("urn:urn-smith:contract-checking:definition:rule-use", rt.map(PartUrnSchema, ArgumentsSchema), rt.ruleCheck(oneEntryRule, oneEntryCheck$, {}));

/**
 * The rules that a place uses, each with its arguments
 *
 * @intent Constrains a definition, an operation or an output
 * @see urn:urn-smith:contract-checking:definition:rule-uses
 */
export type RuleUses = RuleUse[] & v.Brand<"urn:urn-smith:contract-checking:definition:rule-uses">;

/** The rules that a place uses, each with its arguments, before URN Smith checks it */
export type UncheckedRuleUses = UncheckedRuleUse[] & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:rule-uses">>;

/**
 * The rules that a place uses, each with its arguments
 *
 * @intent Constrains a definition, an operation or an output
 * @see urn:urn-smith:contract-checking:definition:rule-uses
 */
export const RuleUsesSchema: v.GenericSchema<unknown, RuleUses> = rt.define<RuleUses>("urn:urn-smith:contract-checking:definition:rule-uses", rt.list(RuleUseSchema), rt.ruleCheck(oneBoundPerSideRule, oneBoundPerSideCheck$, {}), rt.ruleCheck(boundsInOrderRule, boundsInOrderCheck$, {}));

/**
 * True when a part is on its way out
 *
 * @intent Warns each contract that still names the part
 * @see urn:urn-smith:contract-checking:definition:deprecated
 */
export type Deprecated = boolean & v.Brand<"urn:urn-smith:contract-checking:definition:deprecated">;

/** True when a part is on its way out, before URN Smith checks it */
export type UncheckedDeprecated = boolean & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:deprecated">>;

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
  "type-parameters": TypeParameters;
  properties?: Properties;
  items?: TypeExpression;
  keys?: TypeExpression;
  values?: TypeExpression;
  variants?: Variants;
  identifier?: Name;
  identifies?: ContractUrn;
  rules: RuleUses;
  deprecated?: Deprecated;
};

/**
 * A definition: its kind or the type it narrows, and what that kind needs
 *
 * @intent Declares one type of the domain with its rules
 * @see urn:urn-smith:contract-checking:definition:definition
 */
export type Definition = DefinitionFields & v.Brand<"urn:urn-smith:contract-checking:definition:definition">;

/** A definition: its kind or the type it narrows, and what that kind needs, before URN Smith checks it */
export type UncheckedDefinition = {
  description: UncheckedText;
  intent: UncheckedText;
  type: UncheckedTypeExpression;
  "type-parameters": UncheckedTypeParameters;
  properties?: UncheckedProperties;
  items?: UncheckedTypeExpression;
  keys?: UncheckedTypeExpression;
  values?: UncheckedTypeExpression;
  variants?: UncheckedVariants;
  identifier?: UncheckedName;
  identifies?: UncheckedContractUrn;
  rules: UncheckedRuleUses;
  deprecated?: UncheckedDeprecated;
};

/**
 * A definition: its kind or the type it narrows, and what that kind needs
 *
 * @intent Declares one type of the domain with its rules
 * @see urn:urn-smith:contract-checking:definition:definition
 */
export const DefinitionSchema: v.GenericSchema<unknown, Definition> = rt.define<Definition>("urn:urn-smith:contract-checking:definition:definition", rt.object({ description: TextSchema, intent: TextSchema, type: TypeExpressionSchema, "type-parameters": TypeParametersSchema, properties: PropertiesSchema, items: TypeExpressionSchema, keys: TypeExpressionSchema, values: TypeExpressionSchema, variants: VariantsSchema, identifier: NameSchema, identifies: ContractUrnSchema, rules: RuleUsesSchema, deprecated: DeprecatedSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["description", "intent", "type", "type-parameters", "rules"] }), rt.ruleCheck(structureOfAnObjectRule, structureOfAnObjectCheck$, {}), rt.ruleCheck(structureOfAnArrayRule, structureOfAnArrayCheck$, {}), rt.ruleCheck(structureOfAMapRule, structureOfAMapCheck$, {}), rt.ruleCheck(structureOfAUnionRule, structureOfAUnionCheck$, {}));

/**
 * The definitions of a contract by name
 *
 * @intent Holds each type that the contract declares
 * @see urn:urn-smith:contract-checking:definition:definitions
 */
export type Definitions = { [key: string]: Definition } & v.Brand<"urn:urn-smith:contract-checking:definition:definitions">;

/** The definitions of a contract by name, before URN Smith checks it */
export type UncheckedDefinitions = { [key: string]: UncheckedDefinition };

/**
 * The definitions of a contract by name
 *
 * @intent Holds each type that the contract declares
 * @see urn:urn-smith:contract-checking:definition:definitions
 */
export const DefinitionsSchema: v.GenericSchema<unknown, Definitions> = rt.define<Definitions>("urn:urn-smith:contract-checking:definition:definitions", rt.map(PartNameSchema, DefinitionSchema));

/**
 * A kind, an operation or an output
 *
 * @intent Names a place where a rule may be used
 * @see urn:urn-smith:contract-checking:definition:place
 */
export type Place = string & v.Brand<"urn:urn-smith:contract-checking:definition:place">;

/** A kind, an operation or an output, before URN Smith checks it */
export type UncheckedPlace = string & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:place">>;

/**
 * A kind, an operation or an output
 *
 * @intent Names a place where a rule may be used
 * @see urn:urn-smith:contract-checking:definition:place
 */
export const PlaceSchema: v.GenericSchema<unknown, Place> = rt.define<Place>("urn:urn-smith:contract-checking:definition:place", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["boolean", "decimal", "string", "object", "array", "map", "union", "operation", "output"] }));

/**
 * The places where a rule may be used, each at most once, and no place for a rule that the parse enforces
 *
 * @intent Lists where a rule may be used
 * @see urn:urn-smith:contract-checking:definition:places
 */
export type Places = Place[] & v.Brand<"urn:urn-smith:contract-checking:definition:places">;

/** The places where a rule may be used, each at most once, and no place for a rule that the parse enforces, before URN Smith checks it */
export type UncheckedPlaces = UncheckedPlace[] & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:places">>;

/**
 * The places where a rule may be used, each at most once, and no place for a rule that the parse enforces
 *
 * @intent Lists where a rule may be used
 * @see urn:urn-smith:contract-checking:definition:places
 */
export const PlacesSchema: v.GenericSchema<unknown, Places> = rt.define<Places>("urn:urn-smith:contract-checking:definition:places", rt.list(PlaceSchema), rt.ruleCheck(core.distinctItemsRule, core.distinctItemsCheck$, {}));

/**
 * The URN of the operation that checks a rule, or none for a rule that the parse enforces
 *
 * @intent Lets the core write none for a rule that no operation checks
 * @see urn:urn-smith:contract-checking:definition:check-or-none
 */
export type CheckOrNone = string & v.Brand<"urn:urn-smith:contract-checking:definition:check-or-none">;

/** The URN of the operation that checks a rule, or none for a rule that the parse enforces, before URN Smith checks it */
export type UncheckedCheckOrNone = string & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:check-or-none">>;

/**
 * The URN of the operation that checks a rule, or none for a rule that the parse enforces
 *
 * @intent Lets the core write none for a rule that no operation checks
 * @see urn:urn-smith:contract-checking:definition:check-or-none
 */
export const CheckOrNoneSchema: v.GenericSchema<unknown, CheckOrNone> = rt.define<CheckOrNone>("urn:urn-smith:contract-checking:definition:check-or-none", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck$, { pattern: "none|urn:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:(definition|rule|operation):[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }));

/**
 * Whether a broken rule is an error or a warning
 *
 * @intent Says whether a broken rule refuses the value
 * @see urn:urn-smith:contract-checking:definition:severity
 */
export type Severity = string & v.Brand<"urn:urn-smith:contract-checking:definition:severity">;

/** Whether a broken rule is an error or a warning, before URN Smith checks it */
export type UncheckedSeverity = string & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:severity">>;

/**
 * Whether a broken rule is an error or a warning
 *
 * @intent Says whether a broken rule refuses the value
 * @see urn:urn-smith:contract-checking:definition:severity
 */
export const SeveritySchema: v.GenericSchema<unknown, Severity> = rt.define<Severity>("urn:urn-smith:contract-checking:definition:severity", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["error", "warning"] }));

/**
 * A rule: where it applies, the operation that checks it, its message and its severity
 *
 * @intent Declares one constraint of the domain, with one meaning in every target
 * @see urn:urn-smith:contract-checking:definition:rule-declaration
 */
export type RuleDeclarationFields = {
  description: Text;
  intent: Text;
  "applies-to": Places;
  check: CheckOrNone;
  "failure-message": Text;
  severity: Severity;
  deprecated?: Deprecated;
};

/**
 * A rule: where it applies, the operation that checks it, its message and its severity
 *
 * @intent Declares one constraint of the domain, with one meaning in every target
 * @see urn:urn-smith:contract-checking:definition:rule-declaration
 */
export type RuleDeclaration = RuleDeclarationFields & v.Brand<"urn:urn-smith:contract-checking:definition:rule-declaration">;

/** A rule: where it applies, the operation that checks it, its message and its severity, before URN Smith checks it */
export type UncheckedRuleDeclaration = {
  description: UncheckedText;
  intent: UncheckedText;
  "applies-to": UncheckedPlaces;
  check: UncheckedCheckOrNone;
  "failure-message": UncheckedText;
  severity: UncheckedSeverity;
  deprecated?: UncheckedDeprecated;
};

/**
 * A rule: where it applies, the operation that checks it, its message and its severity
 *
 * @intent Declares one constraint of the domain, with one meaning in every target
 * @see urn:urn-smith:contract-checking:definition:rule-declaration
 */
export const RuleDeclarationSchema: v.GenericSchema<unknown, RuleDeclaration> = rt.define<RuleDeclaration>("urn:urn-smith:contract-checking:definition:rule-declaration", rt.object({ description: TextSchema, intent: TextSchema, "applies-to": PlacesSchema, check: CheckOrNoneSchema, "failure-message": TextSchema, severity: SeveritySchema, deprecated: DeprecatedSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["description", "intent", "applies-to", "check", "failure-message", "severity"] }));

/**
 * The rules of a contract by name
 *
 * @intent Holds each rule that the contract declares
 * @see urn:urn-smith:contract-checking:definition:rule-declarations
 */
export type RuleDeclarations = { [key: string]: RuleDeclaration } & v.Brand<"urn:urn-smith:contract-checking:definition:rule-declarations">;

/** The rules of a contract by name, before URN Smith checks it */
export type UncheckedRuleDeclarations = { [key: string]: UncheckedRuleDeclaration };

/**
 * The rules of a contract by name
 *
 * @intent Holds each rule that the contract declares
 * @see urn:urn-smith:contract-checking:definition:rule-declarations
 */
export const RuleDeclarationsSchema: v.GenericSchema<unknown, RuleDeclarations> = rt.define<RuleDeclarations>("urn:urn-smith:contract-checking:definition:rule-declarations", rt.map(PartNameSchema, RuleDeclarationSchema));

/**
 * The name of an operation, which an implementation can hold in a text
 *
 * @intent Lets an implementation fail with the URN of its operation
 * @see urn:urn-smith:contract-checking:definition:operation-name
 */
export type OperationName = PartName & v.Brand<"urn:urn-smith:contract-checking:definition:operation-name">;

/** The name of an operation, which an implementation can hold in a text, before URN Smith checks it */
export type UncheckedOperationName = UncheckedPartName;

/**
 * The name of an operation, which an implementation can hold in a text
 *
 * @intent Lets an implementation fail with the URN of its operation
 * @see urn:urn-smith:contract-checking:definition:operation-name
 */
export const OperationNameSchema: v.GenericSchema<unknown, OperationName> = rt.define<OperationName>("urn:urn-smith:contract-checking:definition:operation-name", PartNameSchema, rt.ruleCheck(freeKeyRule, freeKeyCheck$, {}));

/**
 * always, otherwise, or the URN of the operation that tells whether the output applies
 *
 * @intent Chooses the output that an operation gives
 * @see urn:urn-smith:contract-checking:definition:guard
 */
export type Guard = string & v.Brand<"urn:urn-smith:contract-checking:definition:guard">;

/** always, otherwise, or the URN of the operation that tells whether the output applies, before URN Smith checks it */
export type UncheckedGuard = string & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:guard">>;

/**
 * always, otherwise, or the URN of the operation that tells whether the output applies
 *
 * @intent Chooses the output that an operation gives
 * @see urn:urn-smith:contract-checking:definition:guard
 */
export const GuardSchema: v.GenericSchema<unknown, Guard> = rt.define<Guard>("urn:urn-smith:contract-checking:definition:guard", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck$, { pattern: "always|otherwise|urn:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:(definition|rule|operation):[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }));

/**
 * An output: the type of its value, its rules and the guard that chooses it
 *
 * @intent Declares one result of an operation
 * @see urn:urn-smith:contract-checking:definition:output
 */
export type OutputFields = {
  value: TypeExpression;
  rules: RuleUses;
  when: Guard;
};

/**
 * An output: the type of its value, its rules and the guard that chooses it
 *
 * @intent Declares one result of an operation
 * @see urn:urn-smith:contract-checking:definition:output
 */
export type Output = OutputFields & v.Brand<"urn:urn-smith:contract-checking:definition:output">;

/** An output: the type of its value, its rules and the guard that chooses it, before URN Smith checks it */
export type UncheckedOutput = {
  value: UncheckedTypeExpression;
  rules: UncheckedRuleUses;
  when: UncheckedGuard;
};

/**
 * An output: the type of its value, its rules and the guard that chooses it
 *
 * @intent Declares one result of an operation
 * @see urn:urn-smith:contract-checking:definition:output
 */
export const OutputSchema: v.GenericSchema<unknown, Output> = rt.define<Output>("urn:urn-smith:contract-checking:definition:output", rt.object({ value: TypeExpressionSchema, rules: RuleUsesSchema, when: GuardSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value", "rules", "when"] }));

/**
 * One output, by its name
 *
 * @intent Names an output of an operation
 * @see urn:urn-smith:contract-checking:definition:output-entry
 */
export type OutputEntry = { [key: string]: Output } & v.Brand<"urn:urn-smith:contract-checking:definition:output-entry">;

/** One output, by its name, before URN Smith checks it */
export type UncheckedOutputEntry = { [key: string]: UncheckedOutput };

/**
 * One output, by its name
 *
 * @intent Names an output of an operation
 * @see urn:urn-smith:contract-checking:definition:output-entry
 */
export const OutputEntrySchema: v.GenericSchema<unknown, OutputEntry> = rt.define<OutputEntry>("urn:urn-smith:contract-checking:definition:output-entry", rt.map(NameSchema, OutputSchema), rt.ruleCheck(oneEntryRule, oneEntryCheck$, {}));

/**
 * The outputs of an operation, in order, each with its guard
 *
 * @intent Lets an operation give one of several results
 * @see urn:urn-smith:contract-checking:definition:outputs
 */
export type Outputs = OutputEntry[] & v.Brand<"urn:urn-smith:contract-checking:definition:outputs">;

/** The outputs of an operation, in order, each with its guard, before URN Smith checks it */
export type UncheckedOutputs = UncheckedOutputEntry[] & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:outputs">>;

/**
 * The outputs of an operation, in order, each with its guard
 *
 * @intent Lets an operation give one of several results
 * @see urn:urn-smith:contract-checking:definition:outputs
 */
export const OutputsSchema: v.GenericSchema<unknown, Outputs> = rt.define<Outputs>("urn:urn-smith:contract-checking:definition:outputs", rt.list(OutputEntrySchema), rt.ruleCheck(core.atLeastItemsRule, core.atLeastItemsCheck$, { count: rt.Decimal.of("1") }), rt.ruleCheck(guardsInOrderRule, guardsInOrderCheck$, {}));

/**
 * An operation: its input, its outputs and its rules
 *
 * @intent Declares one computation of the domain
 * @see urn:urn-smith:contract-checking:definition:operation
 */
export type OperationFields = {
  description: Text;
  intent: Text;
  "type-parameters": TypeParameters;
  input: TypeExpression;
  outputs: Outputs;
  rules: RuleUses;
  deprecated?: Deprecated;
};

/**
 * An operation: its input, its outputs and its rules
 *
 * @intent Declares one computation of the domain
 * @see urn:urn-smith:contract-checking:definition:operation
 */
export type Operation = OperationFields & v.Brand<"urn:urn-smith:contract-checking:definition:operation">;

/** An operation: its input, its outputs and its rules, before URN Smith checks it */
export type UncheckedOperation = {
  description: UncheckedText;
  intent: UncheckedText;
  "type-parameters": UncheckedTypeParameters;
  input: UncheckedTypeExpression;
  outputs: UncheckedOutputs;
  rules: UncheckedRuleUses;
  deprecated?: UncheckedDeprecated;
};

/**
 * An operation: its input, its outputs and its rules
 *
 * @intent Declares one computation of the domain
 * @see urn:urn-smith:contract-checking:definition:operation
 */
export const OperationSchema: v.GenericSchema<unknown, Operation> = rt.define<Operation>("urn:urn-smith:contract-checking:definition:operation", rt.object({ description: TextSchema, intent: TextSchema, "type-parameters": TypeParametersSchema, input: TypeExpressionSchema, outputs: OutputsSchema, rules: RuleUsesSchema, deprecated: DeprecatedSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["description", "intent", "type-parameters", "input", "outputs", "rules"] }));

/**
 * The operations of a contract by name
 *
 * @intent Holds each operation that the contract declares
 * @see urn:urn-smith:contract-checking:definition:operations
 */
export type Operations = { [key: string]: Operation } & v.Brand<"urn:urn-smith:contract-checking:definition:operations">;

/** The operations of a contract by name, before URN Smith checks it */
export type UncheckedOperations = { [key: string]: UncheckedOperation };

/**
 * The operations of a contract by name
 *
 * @intent Holds each operation that the contract declares
 * @see urn:urn-smith:contract-checking:definition:operations
 */
export const OperationsSchema: v.GenericSchema<unknown, Operations> = rt.define<Operations>("urn:urn-smith:contract-checking:definition:operations", rt.map(OperationNameSchema, OperationSchema));

/**
 * One or more states, each at most once
 *
 * @intent Lists the states that a value can start in, or that a transition leads from or to
 * @see urn:urn-smith:contract-checking:definition:states
 */
export type States = string[] & v.Brand<"urn:urn-smith:contract-checking:definition:states">;

/** One or more states, each at most once, before URN Smith checks it */
export type UncheckedStates = string[] & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:states">>;

/**
 * One or more states, each at most once
 *
 * @intent Lists the states that a value can start in, or that a transition leads from or to
 * @see urn:urn-smith:contract-checking:definition:states
 */
export const StatesSchema: v.GenericSchema<unknown, States> = rt.define<States>("urn:urn-smith:contract-checking:definition:states", rt.list(rt.string()), rt.ruleCheck(core.atLeastItemsRule, core.atLeastItemsCheck$, { count: rt.Decimal.of("1") }), rt.ruleCheck(core.distinctItemsRule, core.distinctItemsCheck$, {}));

/**
 * The states that no transition leaves, each at most once, and none for a lifecycle that never ends
 *
 * @intent Lists the states in which a value stays for good
 * @see urn:urn-smith:contract-checking:definition:final-states
 */
export type FinalStates = string[] & v.Brand<"urn:urn-smith:contract-checking:definition:final-states">;

/** The states that no transition leaves, each at most once, and none for a lifecycle that never ends, before URN Smith checks it */
export type UncheckedFinalStates = string[] & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:final-states">>;

/**
 * The states that no transition leaves, each at most once, and none for a lifecycle that never ends
 *
 * @intent Lists the states in which a value stays for good
 * @see urn:urn-smith:contract-checking:definition:final-states
 */
export const FinalStatesSchema: v.GenericSchema<unknown, FinalStates> = rt.define<FinalStates>("urn:urn-smith:contract-checking:definition:final-states", rt.list(rt.string()), rt.ruleCheck(core.distinctItemsRule, core.distinctItemsCheck$, {}));

/**
 * A transition: the states in which its operation can run, and the states that it can lead to
 *
 * @intent Says what an operation may do to the state
 * @see urn:urn-smith:contract-checking:definition:transition
 */
export type TransitionFields = {
  from: States;
  to: States;
};

/**
 * A transition: the states in which its operation can run, and the states that it can lead to
 *
 * @intent Says what an operation may do to the state
 * @see urn:urn-smith:contract-checking:definition:transition
 */
export type Transition = TransitionFields & v.Brand<"urn:urn-smith:contract-checking:definition:transition">;

/** A transition: the states in which its operation can run, and the states that it can lead to, before URN Smith checks it */
export type UncheckedTransition = {
  from: UncheckedStates;
  to: UncheckedStates;
};

/**
 * A transition: the states in which its operation can run, and the states that it can lead to
 *
 * @intent Says what an operation may do to the state
 * @see urn:urn-smith:contract-checking:definition:transition
 */
export const TransitionSchema: v.GenericSchema<unknown, Transition> = rt.define<Transition>("urn:urn-smith:contract-checking:definition:transition", rt.object({ from: StatesSchema, to: StatesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["from", "to"] }));

/**
 * One transition, by the URN of its operation
 *
 * @intent Names the operation that makes the transition
 * @see urn:urn-smith:contract-checking:definition:transition-entry
 */
export type TransitionEntry = { [key: string]: Transition } & v.Brand<"urn:urn-smith:contract-checking:definition:transition-entry">;

/** One transition, by the URN of its operation, before URN Smith checks it */
export type UncheckedTransitionEntry = { [key: string]: UncheckedTransition };

/**
 * One transition, by the URN of its operation
 *
 * @intent Names the operation that makes the transition
 * @see urn:urn-smith:contract-checking:definition:transition-entry
 */
export const TransitionEntrySchema: v.GenericSchema<unknown, TransitionEntry> = rt.define<TransitionEntry>("urn:urn-smith:contract-checking:definition:transition-entry", rt.map(PartUrnSchema, TransitionSchema), rt.ruleCheck(oneEntryRule, oneEntryCheck$, {}));

/**
 * The transitions of a lifecycle, in order
 *
 * @intent Lists each operation that can change the state
 * @see urn:urn-smith:contract-checking:definition:transitions
 */
export type Transitions = TransitionEntry[] & v.Brand<"urn:urn-smith:contract-checking:definition:transitions">;

/** The transitions of a lifecycle, in order, before URN Smith checks it */
export type UncheckedTransitions = UncheckedTransitionEntry[] & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:transitions">>;

/**
 * The transitions of a lifecycle, in order
 *
 * @intent Lists each operation that can change the state
 * @see urn:urn-smith:contract-checking:definition:transitions
 */
export const TransitionsSchema: v.GenericSchema<unknown, Transitions> = rt.define<Transitions>("urn:urn-smith:contract-checking:definition:transitions", rt.list(TransitionEntrySchema), rt.ruleCheck(core.atLeastItemsRule, core.atLeastItemsCheck$, { count: rt.Decimal.of("1") }));

/**
 * A lifecycle: the states of a definition, and the operations that lead from one state to another
 *
 * @intent Shows in one place each way that a value of the domain can change
 * @see urn:urn-smith:contract-checking:definition:lifecycle
 */
export type LifecycleFields = {
  description: Text;
  intent: Text;
  subject: PartUrn;
  "state-property": Name;
  initial: States;
  final: FinalStates;
  transitions: Transitions;
};

/**
 * A lifecycle: the states of a definition, and the operations that lead from one state to another
 *
 * @intent Shows in one place each way that a value of the domain can change
 * @see urn:urn-smith:contract-checking:definition:lifecycle
 */
export type Lifecycle = LifecycleFields & v.Brand<"urn:urn-smith:contract-checking:definition:lifecycle">;

/** A lifecycle: the states of a definition, and the operations that lead from one state to another, before URN Smith checks it */
export type UncheckedLifecycle = {
  description: UncheckedText;
  intent: UncheckedText;
  subject: UncheckedPartUrn;
  "state-property": UncheckedName;
  initial: UncheckedStates;
  final: UncheckedFinalStates;
  transitions: UncheckedTransitions;
};

/**
 * A lifecycle: the states of a definition, and the operations that lead from one state to another
 *
 * @intent Shows in one place each way that a value of the domain can change
 * @see urn:urn-smith:contract-checking:definition:lifecycle
 */
export const LifecycleSchema: v.GenericSchema<unknown, Lifecycle> = rt.define<Lifecycle>("urn:urn-smith:contract-checking:definition:lifecycle", rt.object({ description: TextSchema, intent: TextSchema, subject: PartUrnSchema, "state-property": NameSchema, initial: StatesSchema, final: FinalStatesSchema, transitions: TransitionsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["description", "intent", "subject", "state-property", "initial", "final", "transitions"] }));

/**
 * The lifecycles of a contract by name
 *
 * @intent Holds each lifecycle that the contract declares
 * @see urn:urn-smith:contract-checking:definition:lifecycles
 */
export type Lifecycles = { [key: string]: Lifecycle } & v.Brand<"urn:urn-smith:contract-checking:definition:lifecycles">;

/** The lifecycles of a contract by name, before URN Smith checks it */
export type UncheckedLifecycles = { [key: string]: UncheckedLifecycle };

/**
 * The lifecycles of a contract by name
 *
 * @intent Holds each lifecycle that the contract declares
 * @see urn:urn-smith:contract-checking:definition:lifecycles
 */
export const LifecyclesSchema: v.GenericSchema<unknown, Lifecycles> = rt.define<Lifecycles>("urn:urn-smith:contract-checking:definition:lifecycles", rt.map(PartNameSchema, LifecycleSchema));

/**
 * A domain contract: its header, the contracts it uses, its definitions, rules and operations, and the lifecycles that it may have
 *
 * @intent Gives one file the whole description of one domain
 * @see urn:urn-smith:contract-checking:definition:domain-contract
 */
export type DomainContractFields = {
  contract: ContractHeader;
  uses: Uses;
  definitions: Definitions;
  rules: RuleDeclarations;
  operations: Operations;
  lifecycles?: Lifecycles;
};

/**
 * A domain contract: its header, the contracts it uses, its definitions, rules and operations, and the lifecycles that it may have
 *
 * @intent Gives one file the whole description of one domain
 * @see urn:urn-smith:contract-checking:definition:domain-contract
 */
export type DomainContract = DomainContractFields & v.Brand<"urn:urn-smith:contract-checking:definition:domain-contract">;

/** A domain contract: its header, the contracts it uses, its definitions, rules and operations, and the lifecycles that it may have, before URN Smith checks it */
export type UncheckedDomainContract = {
  contract: UncheckedContractHeader;
  uses: UncheckedUses;
  definitions: UncheckedDefinitions;
  rules: UncheckedRuleDeclarations;
  operations: UncheckedOperations;
  lifecycles?: UncheckedLifecycles;
};

/**
 * A domain contract: its header, the contracts it uses, its definitions, rules and operations, and the lifecycles that it may have
 *
 * @intent Gives one file the whole description of one domain
 * @see urn:urn-smith:contract-checking:definition:domain-contract
 */
export const DomainContractSchema: v.GenericSchema<unknown, DomainContract> = rt.define<DomainContract>("urn:urn-smith:contract-checking:definition:domain-contract", rt.object({ contract: ContractHeaderSchema, uses: UsesSchema, definitions: DefinitionsSchema, rules: RuleDeclarationsSchema, operations: OperationsSchema, lifecycles: LifecyclesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["contract", "uses", "definitions", "rules", "operations"] }));

/**
 * The text of each contract file of a set, by its file name
 *
 * @intent Gives the checks of the whole set every file at once
 * @see urn:urn-smith:contract-checking:definition:contract-set
 */
export type ContractSet = { [key: string]: string } & v.Brand<"urn:urn-smith:contract-checking:definition:contract-set">;

/** The text of each contract file of a set, by its file name, before URN Smith checks it */
export type UncheckedContractSet = { [key: string]: string };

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

/** A name or a choice to check, before URN Smith checks it */
export type UncheckedNameCheckInput = {
  value: string;
};

/**
 * A name or a choice to check
 *
 * @intent Types the input of the check of free-key
 * @see urn:urn-smith:contract-checking:definition:name-check-input
 */
export const NameCheckInputSchema: v.GenericSchema<unknown, NameCheckInput> = rt.define<NameCheckInput>("urn:urn-smith:contract-checking:definition:name-check-input", rt.object({ value: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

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

/** A part name to check, before URN Smith checks it */
export type UncheckedPartNameCheckInput = {
  value: UncheckedPartName;
};

/**
 * A part name to check
 *
 * @intent Types the input of the check of not-reserved
 * @see urn:urn-smith:contract-checking:definition:part-name-check-input
 */
export const PartNameCheckInputSchema: v.GenericSchema<unknown, PartNameCheckInput> = rt.define<PartNameCheckInput>("urn:urn-smith:contract-checking:definition:part-name-check-input", rt.object({ value: PartNameSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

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
export interface MapCheckInput<T> extends MapCheckInputFields<T>, v.Brand<"urn:urn-smith:contract-checking:definition:map-check-input"> {}

/** A map to check, before URN Smith checks it */
export interface UncheckedMapCheckInput<T> {
  value: core.UncheckedMapOf<T>;
}

/**
 * A map to check
 *
 * @intent Types the input of the check of one-entry
 * @see urn:urn-smith:contract-checking:definition:map-check-input
 */
export const mapCheckInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, MapCheckInput<T>> =>
  rt.define<MapCheckInput<T>>("urn:urn-smith:contract-checking:definition:map-check-input", rt.object({ value: core.mapOfSchema(t) }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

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

/** A definition to check, before URN Smith checks it */
export type UncheckedDefinitionCheckInput = {
  value: UncheckedDefinition;
};

/**
 * A definition to check
 *
 * @intent Types the input of the checks of the four structure rules
 * @see urn:urn-smith:contract-checking:definition:definition-check-input
 */
export const DefinitionCheckInputSchema: v.GenericSchema<unknown, DefinitionCheckInput> = rt.define<DefinitionCheckInput>("urn:urn-smith:contract-checking:definition:definition-check-input", rt.object({ value: DefinitionSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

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

/** The outputs of an operation to check, before URN Smith checks it */
export type UncheckedOutputsCheckInput = {
  value: UncheckedOutputs;
};

/**
 * The outputs of an operation to check
 *
 * @intent Types the input of the check of guards-in-order
 * @see urn:urn-smith:contract-checking:definition:outputs-check-input
 */
export const OutputsCheckInputSchema: v.GenericSchema<unknown, OutputsCheckInput> = rt.define<OutputsCheckInput>("urn:urn-smith:contract-checking:definition:outputs-check-input", rt.object({ value: OutputsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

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

/** The rule uses of a place to check, before URN Smith checks it */
export type UncheckedRuleUsesCheckInput = {
  value: UncheckedRuleUses;
};

/**
 * The rule uses of a place to check
 *
 * @intent Types the input of the checks of the two bound rules
 * @see urn:urn-smith:contract-checking:definition:rule-uses-check-input
 */
export const RuleUsesCheckInputSchema: v.GenericSchema<unknown, RuleUsesCheckInput> = rt.define<RuleUsesCheckInput>("urn:urn-smith:contract-checking:definition:rule-uses-check-input", rt.object({ value: RuleUsesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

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

/** A set of contract files to check, before URN Smith checks it */
export type UncheckedSetCheckInput = {
  value: UncheckedContractSet;
};

/**
 * A set of contract files to check
 *
 * @intent Types the input of the check of each rule that reads the whole set
 * @see urn:urn-smith:contract-checking:definition:set-check-input
 */
export const SetCheckInputSchema: v.GenericSchema<unknown, SetCheckInput> = rt.define<SetCheckInput>("urn:urn-smith:contract-checking:definition:set-check-input", rt.object({ value: ContractSetSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

/**
 * A problem that check finds, with its place, the rule that it breaks and its message. It may also have what the author wrote, what the place allows and the name that is nearest to what the author wrote
 *
 * @intent Tells an author what is wrong and where
 * @see urn:urn-smith:contract-checking:definition:found-problem
 */
export type FoundProblemFields = {
  file: string;
  path: string;
  rule: string;
  message: string;
  severity: Severity;
  line: rt.Decimal;
  found?: string;
  allowed?: string;
  nearest?: string;
};

/**
 * A problem that check finds, with its place, the rule that it breaks and its message. It may also have what the author wrote, what the place allows and the name that is nearest to what the author wrote
 *
 * @intent Tells an author what is wrong and where
 * @see urn:urn-smith:contract-checking:definition:found-problem
 */
export type FoundProblem = FoundProblemFields & v.Brand<"urn:urn-smith:contract-checking:definition:found-problem">;

/** A problem that check finds, with its place, the rule that it breaks and its message. It may also have what the author wrote, what the place allows and the name that is nearest to what the author wrote, before URN Smith checks it */
export type UncheckedFoundProblem = {
  file: string;
  path: string;
  rule: string;
  message: string;
  severity: UncheckedSeverity;
  line: rt.Decimal;
  found?: string;
  allowed?: string;
  nearest?: string;
};

/**
 * A problem that check finds, with its place, the rule that it breaks and its message. It may also have what the author wrote, what the place allows and the name that is nearest to what the author wrote
 *
 * @intent Tells an author what is wrong and where
 * @see urn:urn-smith:contract-checking:definition:found-problem
 */
export const FoundProblemSchema: v.GenericSchema<unknown, FoundProblem> = rt.define<FoundProblem>("urn:urn-smith:contract-checking:definition:found-problem", rt.object({ file: rt.string(), path: rt.string(), rule: rt.string(), message: rt.string(), severity: SeveritySchema, line: rt.decimal(), found: rt.string(), allowed: rt.string(), nearest: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["file", "path", "rule", "message", "severity", "line"] }));

/**
 * Each problem that check finds in a set of contract files, in order
 *
 * @intent Types the output of problems-of-set
 * @see urn:urn-smith:contract-checking:definition:found-problems
 */
export type FoundProblems = FoundProblem[] & v.Brand<"urn:urn-smith:contract-checking:definition:found-problems">;

/** Each problem that check finds in a set of contract files, in order, before URN Smith checks it */
export type UncheckedFoundProblems = UncheckedFoundProblem[] & Partial<v.Brand<"urn:urn-smith:contract-checking:definition:found-problems">>;

/**
 * Each problem that check finds in a set of contract files, in order
 *
 * @intent Types the output of problems-of-set
 * @see urn:urn-smith:contract-checking:definition:found-problems
 */
export const FoundProblemsSchema: v.GenericSchema<unknown, FoundProblems> = rt.define<FoundProblems>("urn:urn-smith:contract-checking:definition:found-problems", rt.list(FoundProblemSchema));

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

/** A path that the command reads, and the error of the read, empty when the read worked, before URN Smith checks it */
export type UncheckedReadResult = {
  path: string;
  error: string;
};

/**
 * A path that the command reads, and the error of the read, empty when the read worked
 *
 * @intent Types the input of readable-path-check
 * @see urn:urn-smith:contract-checking:definition:read-result
 */
export const ReadResultSchema: v.GenericSchema<unknown, ReadResult> = rt.define<ReadResult>("urn:urn-smith:contract-checking:definition:read-result", rt.object({ path: rt.string(), error: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "error"] }));

/**
 * What each function of the implementation takes and gives.
 *
 * Numbers are Decimal, from ./runtime.ts: Decimal.of("2.50"), and the methods add, negate, multiply, compare and equals. divide needs the digits and the rounding, as in divide(by, 2, "half-up").
 * The core counts days and reads times: daysBetween, addDays, addMonths and timestampOf, from ./core.generated.ts.
 * An implementation keeps no state, reads no clock and imports only the files beside it.
 */
export interface ContractCheckingImplementation {
  /**
   * True when the part name is not a kind or a reserved word
   *
   * @intent Checks the rule not-reserved
   * @see urn:urn-smith:contract-checking:operation:not-reserved-check
   */
  notReservedCheck(input: PartNameCheckInputFields): boolean;
  /**
   * True when the map has exactly one entry
   *
   * @intent Checks the rule one-entry
   * @see urn:urn-smith:contract-checking:operation:one-entry-check
   */
  oneEntryCheck<T>(input: MapCheckInputFields<T>): boolean;
  /**
   * True when a definition of the kind object has properties, and no other definition has properties or identifier
   *
   * @intent Checks the rule structure-of-an-object
   * @see urn:urn-smith:contract-checking:operation:structure-of-an-object-check
   */
  structureOfAnObjectCheck(input: DefinitionCheckInputFields): boolean;
  /**
   * True when a definition of the kind array has items, and no other definition has items
   *
   * @intent Checks the rule structure-of-an-array
   * @see urn:urn-smith:contract-checking:operation:structure-of-an-array-check
   */
  structureOfAnArrayCheck(input: DefinitionCheckInputFields): boolean;
  /**
   * True when a definition of the kind map has keys and values, and no other definition has keys or values
   *
   * @intent Checks the rule structure-of-a-map
   * @see urn:urn-smith:contract-checking:operation:structure-of-a-map-check
   */
  structureOfAMapCheck(input: DefinitionCheckInputFields): boolean;
  /**
   * True when a definition of the kind union has variants, and no other definition has variants
   *
   * @intent Checks the rule structure-of-a-union
   * @see urn:urn-smith:contract-checking:operation:structure-of-a-union-check
   */
  structureOfAUnionCheck(input: DefinitionCheckInputFields): boolean;
  /**
   * True when a single output has the guard always, or when each output but the last names an operation and the last has otherwise
   *
   * @intent Checks the rule guards-in-order
   * @see urn:urn-smith:contract-checking:operation:guards-in-order-check
   */
  guardsInOrderCheck(input: OutputsCheckInputFields): boolean;
  /**
   * True when the rule uses have at most one lower and one upper bound of each measure
   *
   * @intent Checks the rule one-bound-per-side
   * @see urn:urn-smith:contract-checking:operation:one-bound-per-side-check
   */
  oneBoundPerSideCheck(input: RuleUsesCheckInputFields): boolean;
  /**
   * True when each lower bound of each measure is at most its upper bound, and below it when either is exclusive
   *
   * @intent Checks the rule bounds-in-order
   * @see urn:urn-smith:contract-checking:operation:bounds-in-order-check
   */
  boundsInOrderCheck(input: RuleUsesCheckInputFields): boolean;
  /**
   * True when the read of the path gave no error
   *
   * @intent Checks the rule readable-path
   * @see urn:urn-smith:contract-checking:operation:readable-path-check
   */
  readablePathCheck(input: ReadResultFields): boolean;
  /**
   * True when no file of the set breaks the rule acyclic-parts
   *
   * @intent Checks the rule acyclic-parts across the whole set
   * @see urn:urn-smith:contract-checking:operation:acyclic-parts-check
   */
  acyclicPartsCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule satisfiable-definition
   *
   * @intent Checks the rule satisfiable-definition across the whole set
   * @see urn:urn-smith:contract-checking:operation:satisfiable-definition-check
   */
  satisfiableDefinitionCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule known-property
   *
   * @intent Checks the rule known-property across the whole set
   * @see urn:urn-smith:contract-checking:operation:known-property-check
   */
  knownPropertyCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule state-property-with-choices
   *
   * @intent Checks the rule state-property-with-choices across the whole set
   * @see urn:urn-smith:contract-checking:operation:state-property-with-choices-check
   */
  statePropertyWithChoicesCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule known-state
   *
   * @intent Checks the rule known-state across the whole set
   * @see urn:urn-smith:contract-checking:operation:known-state-check
   */
  knownStateCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule reachable-state
   *
   * @intent Checks the rule reachable-state across the whole set
   * @see urn:urn-smith:contract-checking:operation:reachable-state-check
   */
  reachableStateCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule no-transition-from-final
   *
   * @intent Checks the rule no-transition-from-final across the whole set
   * @see urn:urn-smith:contract-checking:operation:no-transition-from-final-check
   */
  noTransitionFromFinalCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule path-to-final-state
   *
   * @intent Checks the rule path-to-final-state across the whole set
   * @see urn:urn-smith:contract-checking:operation:path-to-final-state-check
   */
  pathToFinalStateCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule subject-in-and-out
   *
   * @intent Checks the rule subject-in-and-out across the whole set
   * @see urn:urn-smith:contract-checking:operation:subject-in-and-out-check
   */
  subjectInAndOutCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule one-entry-per-from-state
   *
   * @intent Checks the rule one-entry-per-from-state across the whole set
   * @see urn:urn-smith:contract-checking:operation:one-entry-per-from-state-check
   */
  oneEntryPerFromStateCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule operation-in-transitions
   *
   * @intent Checks the rule operation-in-transitions across the whole set
   * @see urn:urn-smith:contract-checking:operation:operation-in-transitions-check
   */
  operationInTransitionsCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule rule-check-gives-boolean
   *
   * @intent Checks the rule rule-check-gives-boolean across the whole set
   * @see urn:urn-smith:contract-checking:operation:rule-check-gives-boolean-check
   */
  ruleCheckGivesBooleanCheck(input: SetCheckInputFields): boolean;
  /**
   * True when the files of the folder hold a contract file
   *
   * @intent Checks the rule contract-in-folder
   * @see urn:urn-smith:contract-checking:operation:contract-in-folder-check
   */
  contractInFolderCheck(input: SetCheckInputFields): boolean;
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
   * True when no file of the set breaks the rule condition-fits-operation
   *
   * @intent Checks the rule condition-fits-operation across the whole set
   * @see urn:urn-smith:contract-checking:operation:condition-fits-operation-check
   */
  conditionFitsOperationCheck(input: SetCheckInputFields): boolean;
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
   * True when no file of the set breaks the rule stated-required-properties
   *
   * @intent Checks the rule stated-required-properties across the whole set
   * @see urn:urn-smith:contract-checking:operation:stated-required-properties-check
   */
  statedRequiredPropertiesCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule i-regexp-pattern
   *
   * @intent Checks the rule i-regexp-pattern across the whole set
   * @see urn:urn-smith:contract-checking:operation:i-regexp-pattern-check
   */
  iRegexpPatternCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule string-keys
   *
   * @intent Checks the rule string-keys across the whole set
   * @see urn:urn-smith:contract-checking:operation:string-keys-check
   */
  stringKeysCheck(input: SetCheckInputFields): boolean;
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
   * True when no file of the set breaks the rule no-cycle-through-generic
   *
   * @intent Checks the rule no-cycle-through-generic across the whole set
   * @see urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check
   */
  noCycleThroughGenericCheck(input: SetCheckInputFields): boolean;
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
   * True when the text does not hold constructor, prototype or __proto__
   *
   * @intent Checks the rule free-key
   * @see urn:urn-smith:contract-checking:operation:free-key-check
   */
  freeKeyCheck(input: NameCheckInputFields): boolean;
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
   * True when no file of the set breaks the rule unique-domain
   *
   * @intent Checks the rule unique-domain across the whole set
   * @see urn:urn-smith:contract-checking:operation:unique-domain-check
   */
  uniqueDomainCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule type-with-structure
   *
   * @intent Checks the rule type-with-structure across the whole set
   * @see urn:urn-smith:contract-checking:operation:type-with-structure-check
   */
  typeWithStructureCheck(input: SetCheckInputFields): boolean;
  /**
   * True when no file of the set breaks the rule valid-yaml
   *
   * @intent Checks the rule valid-yaml across the whole set
   * @see urn:urn-smith:contract-checking:operation:valid-yaml-check
   */
  validYamlCheck(input: SetCheckInputFields): boolean;
  /**
   * Each problem that check finds in a set of contract files, with its message
   *
   * @intent Lets a scenario read what check tells an author
   * @see urn:urn-smith:contract-checking:operation:problems-of-set
   */
  problemsOfSet(input: SetCheckInputFields): UncheckedFoundProblems;
}

const notReservedCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when the part name is not a kind or a reserved word
 *
 * @intent Checks the rule not-reserved
 * @see urn:urn-smith:contract-checking:operation:not-reserved-check
 */
export function notReservedCheck(input: PartNameCheckInputFields): boolean {
  return notReservedCheck$(rt.received(PartNameCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:not-reserved-check", ...notReservedCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:not-reserved-check
 */
export function notReservedCheck$(input: PartNameCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.notReservedCheck(input), "urn:urn-smith:contract-checking:operation:not-reserved-check");
}

const oneEntryCheck$input = mapCheckInputSchema(rt.json());

const oneEntryCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when the map has exactly one entry
 *
 * @intent Checks the rule one-entry
 * @see urn:urn-smith:contract-checking:operation:one-entry-check
 */
export function oneEntryCheck<T>(input: MapCheckInputFields<T>): boolean {
  return oneEntryCheck$(rt.received(oneEntryCheck$input, input, "urn:urn-smith:contract-checking:operation:one-entry-check", ...oneEntryCheck$rules) as unknown as MapCheckInputFields<T>);
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:one-entry-check
 */
export function oneEntryCheck$<T>(input: MapCheckInputFields<T>): boolean {
  return rt.returned(rt.boolean(), implementation.oneEntryCheck(input), "urn:urn-smith:contract-checking:operation:one-entry-check");
}

const structureOfAnObjectCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when a definition of the kind object has properties, and no other definition has properties or identifier
 *
 * @intent Checks the rule structure-of-an-object
 * @see urn:urn-smith:contract-checking:operation:structure-of-an-object-check
 */
export function structureOfAnObjectCheck(input: DefinitionCheckInputFields): boolean {
  return structureOfAnObjectCheck$(rt.received(DefinitionCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:structure-of-an-object-check", ...structureOfAnObjectCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:structure-of-an-object-check
 */
export function structureOfAnObjectCheck$(input: DefinitionCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.structureOfAnObjectCheck(input), "urn:urn-smith:contract-checking:operation:structure-of-an-object-check");
}

const structureOfAnArrayCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when a definition of the kind array has items, and no other definition has items
 *
 * @intent Checks the rule structure-of-an-array
 * @see urn:urn-smith:contract-checking:operation:structure-of-an-array-check
 */
export function structureOfAnArrayCheck(input: DefinitionCheckInputFields): boolean {
  return structureOfAnArrayCheck$(rt.received(DefinitionCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:structure-of-an-array-check", ...structureOfAnArrayCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:structure-of-an-array-check
 */
export function structureOfAnArrayCheck$(input: DefinitionCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.structureOfAnArrayCheck(input), "urn:urn-smith:contract-checking:operation:structure-of-an-array-check");
}

const structureOfAMapCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when a definition of the kind map has keys and values, and no other definition has keys or values
 *
 * @intent Checks the rule structure-of-a-map
 * @see urn:urn-smith:contract-checking:operation:structure-of-a-map-check
 */
export function structureOfAMapCheck(input: DefinitionCheckInputFields): boolean {
  return structureOfAMapCheck$(rt.received(DefinitionCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:structure-of-a-map-check", ...structureOfAMapCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:structure-of-a-map-check
 */
export function structureOfAMapCheck$(input: DefinitionCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.structureOfAMapCheck(input), "urn:urn-smith:contract-checking:operation:structure-of-a-map-check");
}

const structureOfAUnionCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when a definition of the kind union has variants, and no other definition has variants
 *
 * @intent Checks the rule structure-of-a-union
 * @see urn:urn-smith:contract-checking:operation:structure-of-a-union-check
 */
export function structureOfAUnionCheck(input: DefinitionCheckInputFields): boolean {
  return structureOfAUnionCheck$(rt.received(DefinitionCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:structure-of-a-union-check", ...structureOfAUnionCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:structure-of-a-union-check
 */
export function structureOfAUnionCheck$(input: DefinitionCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.structureOfAUnionCheck(input), "urn:urn-smith:contract-checking:operation:structure-of-a-union-check");
}

const guardsInOrderCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when a single output has the guard always, or when each output but the last names an operation and the last has otherwise
 *
 * @intent Checks the rule guards-in-order
 * @see urn:urn-smith:contract-checking:operation:guards-in-order-check
 */
export function guardsInOrderCheck(input: OutputsCheckInputFields): boolean {
  return guardsInOrderCheck$(rt.received(OutputsCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:guards-in-order-check", ...guardsInOrderCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:guards-in-order-check
 */
export function guardsInOrderCheck$(input: OutputsCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.guardsInOrderCheck(input), "urn:urn-smith:contract-checking:operation:guards-in-order-check");
}

const oneBoundPerSideCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when the rule uses have at most one lower and one upper bound of each measure
 *
 * @intent Checks the rule one-bound-per-side
 * @see urn:urn-smith:contract-checking:operation:one-bound-per-side-check
 */
export function oneBoundPerSideCheck(input: RuleUsesCheckInputFields): boolean {
  return oneBoundPerSideCheck$(rt.received(RuleUsesCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:one-bound-per-side-check", ...oneBoundPerSideCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:one-bound-per-side-check
 */
export function oneBoundPerSideCheck$(input: RuleUsesCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.oneBoundPerSideCheck(input), "urn:urn-smith:contract-checking:operation:one-bound-per-side-check");
}

const boundsInOrderCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when each lower bound of each measure is at most its upper bound, and below it when either is exclusive
 *
 * @intent Checks the rule bounds-in-order
 * @see urn:urn-smith:contract-checking:operation:bounds-in-order-check
 */
export function boundsInOrderCheck(input: RuleUsesCheckInputFields): boolean {
  return boundsInOrderCheck$(rt.received(RuleUsesCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:bounds-in-order-check", ...boundsInOrderCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:bounds-in-order-check
 */
export function boundsInOrderCheck$(input: RuleUsesCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.boundsInOrderCheck(input), "urn:urn-smith:contract-checking:operation:bounds-in-order-check");
}

const readablePathCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "error"] }))];

/**
 * True when the read of the path gave no error
 *
 * @intent Checks the rule readable-path
 * @see urn:urn-smith:contract-checking:operation:readable-path-check
 */
export function readablePathCheck(input: ReadResultFields): boolean {
  return readablePathCheck$(rt.received(ReadResultSchema, input, "urn:urn-smith:contract-checking:operation:readable-path-check", ...readablePathCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:readable-path-check
 */
export function readablePathCheck$(input: ReadResultFields): boolean {
  return rt.returned(rt.boolean(), implementation.readablePathCheck(input), "urn:urn-smith:contract-checking:operation:readable-path-check");
}

const acyclicPartsCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule acyclic-parts
 *
 * @intent Checks the rule acyclic-parts across the whole set
 * @see urn:urn-smith:contract-checking:operation:acyclic-parts-check
 */
export function acyclicPartsCheck(input: SetCheckInputFields): boolean {
  return acyclicPartsCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:acyclic-parts-check", ...acyclicPartsCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:acyclic-parts-check
 */
export function acyclicPartsCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.acyclicPartsCheck(input), "urn:urn-smith:contract-checking:operation:acyclic-parts-check");
}

const satisfiableDefinitionCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule satisfiable-definition
 *
 * @intent Checks the rule satisfiable-definition across the whole set
 * @see urn:urn-smith:contract-checking:operation:satisfiable-definition-check
 */
export function satisfiableDefinitionCheck(input: SetCheckInputFields): boolean {
  return satisfiableDefinitionCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:satisfiable-definition-check", ...satisfiableDefinitionCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:satisfiable-definition-check
 */
export function satisfiableDefinitionCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.satisfiableDefinitionCheck(input), "urn:urn-smith:contract-checking:operation:satisfiable-definition-check");
}

const knownPropertyCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule known-property
 *
 * @intent Checks the rule known-property across the whole set
 * @see urn:urn-smith:contract-checking:operation:known-property-check
 */
export function knownPropertyCheck(input: SetCheckInputFields): boolean {
  return knownPropertyCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:known-property-check", ...knownPropertyCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:known-property-check
 */
export function knownPropertyCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.knownPropertyCheck(input), "urn:urn-smith:contract-checking:operation:known-property-check");
}

const statePropertyWithChoicesCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule state-property-with-choices
 *
 * @intent Checks the rule state-property-with-choices across the whole set
 * @see urn:urn-smith:contract-checking:operation:state-property-with-choices-check
 */
export function statePropertyWithChoicesCheck(input: SetCheckInputFields): boolean {
  return statePropertyWithChoicesCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:state-property-with-choices-check", ...statePropertyWithChoicesCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:state-property-with-choices-check
 */
export function statePropertyWithChoicesCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.statePropertyWithChoicesCheck(input), "urn:urn-smith:contract-checking:operation:state-property-with-choices-check");
}

const knownStateCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule known-state
 *
 * @intent Checks the rule known-state across the whole set
 * @see urn:urn-smith:contract-checking:operation:known-state-check
 */
export function knownStateCheck(input: SetCheckInputFields): boolean {
  return knownStateCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:known-state-check", ...knownStateCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:known-state-check
 */
export function knownStateCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.knownStateCheck(input), "urn:urn-smith:contract-checking:operation:known-state-check");
}

const reachableStateCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule reachable-state
 *
 * @intent Checks the rule reachable-state across the whole set
 * @see urn:urn-smith:contract-checking:operation:reachable-state-check
 */
export function reachableStateCheck(input: SetCheckInputFields): boolean {
  return reachableStateCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:reachable-state-check", ...reachableStateCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:reachable-state-check
 */
export function reachableStateCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.reachableStateCheck(input), "urn:urn-smith:contract-checking:operation:reachable-state-check");
}

const noTransitionFromFinalCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule no-transition-from-final
 *
 * @intent Checks the rule no-transition-from-final across the whole set
 * @see urn:urn-smith:contract-checking:operation:no-transition-from-final-check
 */
export function noTransitionFromFinalCheck(input: SetCheckInputFields): boolean {
  return noTransitionFromFinalCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:no-transition-from-final-check", ...noTransitionFromFinalCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:no-transition-from-final-check
 */
export function noTransitionFromFinalCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.noTransitionFromFinalCheck(input), "urn:urn-smith:contract-checking:operation:no-transition-from-final-check");
}

const pathToFinalStateCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule path-to-final-state
 *
 * @intent Checks the rule path-to-final-state across the whole set
 * @see urn:urn-smith:contract-checking:operation:path-to-final-state-check
 */
export function pathToFinalStateCheck(input: SetCheckInputFields): boolean {
  return pathToFinalStateCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:path-to-final-state-check", ...pathToFinalStateCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:path-to-final-state-check
 */
export function pathToFinalStateCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.pathToFinalStateCheck(input), "urn:urn-smith:contract-checking:operation:path-to-final-state-check");
}

const subjectInAndOutCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule subject-in-and-out
 *
 * @intent Checks the rule subject-in-and-out across the whole set
 * @see urn:urn-smith:contract-checking:operation:subject-in-and-out-check
 */
export function subjectInAndOutCheck(input: SetCheckInputFields): boolean {
  return subjectInAndOutCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:subject-in-and-out-check", ...subjectInAndOutCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:subject-in-and-out-check
 */
export function subjectInAndOutCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.subjectInAndOutCheck(input), "urn:urn-smith:contract-checking:operation:subject-in-and-out-check");
}

const oneEntryPerFromStateCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule one-entry-per-from-state
 *
 * @intent Checks the rule one-entry-per-from-state across the whole set
 * @see urn:urn-smith:contract-checking:operation:one-entry-per-from-state-check
 */
export function oneEntryPerFromStateCheck(input: SetCheckInputFields): boolean {
  return oneEntryPerFromStateCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:one-entry-per-from-state-check", ...oneEntryPerFromStateCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:one-entry-per-from-state-check
 */
export function oneEntryPerFromStateCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.oneEntryPerFromStateCheck(input), "urn:urn-smith:contract-checking:operation:one-entry-per-from-state-check");
}

const operationInTransitionsCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule operation-in-transitions
 *
 * @intent Checks the rule operation-in-transitions across the whole set
 * @see urn:urn-smith:contract-checking:operation:operation-in-transitions-check
 */
export function operationInTransitionsCheck(input: SetCheckInputFields): boolean {
  return operationInTransitionsCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:operation-in-transitions-check", ...operationInTransitionsCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:operation-in-transitions-check
 */
export function operationInTransitionsCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.operationInTransitionsCheck(input), "urn:urn-smith:contract-checking:operation:operation-in-transitions-check");
}

const ruleCheckGivesBooleanCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule rule-check-gives-boolean
 *
 * @intent Checks the rule rule-check-gives-boolean across the whole set
 * @see urn:urn-smith:contract-checking:operation:rule-check-gives-boolean-check
 */
export function ruleCheckGivesBooleanCheck(input: SetCheckInputFields): boolean {
  return ruleCheckGivesBooleanCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:rule-check-gives-boolean-check", ...ruleCheckGivesBooleanCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:rule-check-gives-boolean-check
 */
export function ruleCheckGivesBooleanCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.ruleCheckGivesBooleanCheck(input), "urn:urn-smith:contract-checking:operation:rule-check-gives-boolean-check");
}

const contractInFolderCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when the files of the folder hold a contract file
 *
 * @intent Checks the rule contract-in-folder
 * @see urn:urn-smith:contract-checking:operation:contract-in-folder-check
 */
export function contractInFolderCheck(input: SetCheckInputFields): boolean {
  return contractInFolderCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:contract-in-folder-check", ...contractInFolderCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:contract-in-folder-check
 */
export function contractInFolderCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.contractInFolderCheck(input), "urn:urn-smith:contract-checking:operation:contract-in-folder-check");
}

const acyclicUsesCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule acyclic-uses
 *
 * @intent Checks the rule acyclic-uses across the whole set
 * @see urn:urn-smith:contract-checking:operation:acyclic-uses-check
 */
export function acyclicUsesCheck(input: SetCheckInputFields): boolean {
  return acyclicUsesCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:acyclic-uses-check", ...acyclicUsesCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:acyclic-uses-check
 */
export function acyclicUsesCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.acyclicUsesCheck(input), "urn:urn-smith:contract-checking:operation:acyclic-uses-check");
}

const listedPlaceCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule listed-place
 *
 * @intent Checks the rule listed-place across the whole set
 * @see urn:urn-smith:contract-checking:operation:listed-place-check
 */
export function listedPlaceCheck(input: SetCheckInputFields): boolean {
  return listedPlaceCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:listed-place-check", ...listedPlaceCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:listed-place-check
 */
export function listedPlaceCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.listedPlaceCheck(input), "urn:urn-smith:contract-checking:operation:listed-place-check");
}

const blockStyleCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule block-style
 *
 * @intent Checks the rule block-style across the whole set
 * @see urn:urn-smith:contract-checking:operation:block-style-check
 */
export function blockStyleCheck(input: SetCheckInputFields): boolean {
  return blockStyleCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:block-style-check", ...blockStyleCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:block-style-check
 */
export function blockStyleCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.blockStyleCheck(input), "urn:urn-smith:contract-checking:operation:block-style-check");
}

const conditionFitsOperationCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule condition-fits-operation
 *
 * @intent Checks the rule condition-fits-operation across the whole set
 * @see urn:urn-smith:contract-checking:operation:condition-fits-operation-check
 */
export function conditionFitsOperationCheck(input: SetCheckInputFields): boolean {
  return conditionFitsOperationCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:condition-fits-operation-check", ...conditionFitsOperationCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:condition-fits-operation-check
 */
export function conditionFitsOperationCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.conditionFitsOperationCheck(input), "urn:urn-smith:contract-checking:operation:condition-fits-operation-check");
}

const contractFileNameCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule contract-file-name
 *
 * @intent Checks the rule contract-file-name across the whole set
 * @see urn:urn-smith:contract-checking:operation:contract-file-name-check
 */
export function contractFileNameCheck(input: SetCheckInputFields): boolean {
  return contractFileNameCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:contract-file-name-check", ...contractFileNameCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:contract-file-name-check
 */
export function contractFileNameCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.contractFileNameCheck(input), "urn:urn-smith:contract-checking:operation:contract-file-name-check");
}

const deprecatedPartCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule deprecated-part
 *
 * @intent Checks the rule deprecated-part across the whole set
 * @see urn:urn-smith:contract-checking:operation:deprecated-part-check
 */
export function deprecatedPartCheck(input: SetCheckInputFields): boolean {
  return deprecatedPartCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:deprecated-part-check", ...deprecatedPartCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:deprecated-part-check
 */
export function deprecatedPartCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.deprecatedPartCheck(input), "urn:urn-smith:contract-checking:operation:deprecated-part-check");
}

const statedRequiredPropertiesCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule stated-required-properties
 *
 * @intent Checks the rule stated-required-properties across the whole set
 * @see urn:urn-smith:contract-checking:operation:stated-required-properties-check
 */
export function statedRequiredPropertiesCheck(input: SetCheckInputFields): boolean {
  return statedRequiredPropertiesCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:stated-required-properties-check", ...statedRequiredPropertiesCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:stated-required-properties-check
 */
export function statedRequiredPropertiesCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.statedRequiredPropertiesCheck(input), "urn:urn-smith:contract-checking:operation:stated-required-properties-check");
}

const iRegexpPatternCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule i-regexp-pattern
 *
 * @intent Checks the rule i-regexp-pattern across the whole set
 * @see urn:urn-smith:contract-checking:operation:i-regexp-pattern-check
 */
export function iRegexpPatternCheck(input: SetCheckInputFields): boolean {
  return iRegexpPatternCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:i-regexp-pattern-check", ...iRegexpPatternCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:i-regexp-pattern-check
 */
export function iRegexpPatternCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.iRegexpPatternCheck(input), "urn:urn-smith:contract-checking:operation:i-regexp-pattern-check");
}

const stringKeysCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule string-keys
 *
 * @intent Checks the rule string-keys across the whole set
 * @see urn:urn-smith:contract-checking:operation:string-keys-check
 */
export function stringKeysCheck(input: SetCheckInputFields): boolean {
  return stringKeysCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:string-keys-check", ...stringKeysCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:string-keys-check
 */
export function stringKeysCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.stringKeysCheck(input), "urn:urn-smith:contract-checking:operation:string-keys-check");
}

const domainMatchesFileCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule domain-matches-file
 *
 * @intent Checks the rule domain-matches-file across the whole set
 * @see urn:urn-smith:contract-checking:operation:domain-matches-file-check
 */
export function domainMatchesFileCheck(input: SetCheckInputFields): boolean {
  return domainMatchesFileCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:domain-matches-file-check", ...domainMatchesFileCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:domain-matches-file-check
 */
export function domainMatchesFileCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.domainMatchesFileCheck(input), "urn:urn-smith:contract-checking:operation:domain-matches-file-check");
}

const finiteDefinitionCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule finite-definition
 *
 * @intent Checks the rule finite-definition across the whole set
 * @see urn:urn-smith:contract-checking:operation:finite-definition-check
 */
export function finiteDefinitionCheck(input: SetCheckInputFields): boolean {
  return finiteDefinitionCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:finite-definition-check", ...finiteDefinitionCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:finite-definition-check
 */
export function finiteDefinitionCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.finiteDefinitionCheck(input), "urn:urn-smith:contract-checking:operation:finite-definition-check");
}

const noCycleThroughGenericCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule no-cycle-through-generic
 *
 * @intent Checks the rule no-cycle-through-generic across the whole set
 * @see urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check
 */
export function noCycleThroughGenericCheck(input: SetCheckInputFields): boolean {
  return noCycleThroughGenericCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check", ...noCycleThroughGenericCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check
 */
export function noCycleThroughGenericCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.noCycleThroughGenericCheck(input), "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check");
}

const freeDomainNameCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule free-domain-name
 *
 * @intent Checks the rule free-domain-name across the whole set
 * @see urn:urn-smith:contract-checking:operation:free-domain-name-check
 */
export function freeDomainNameCheck(input: SetCheckInputFields): boolean {
  return freeDomainNameCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:free-domain-name-check", ...freeDomainNameCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:free-domain-name-check
 */
export function freeDomainNameCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.freeDomainNameCheck(input), "urn:urn-smith:contract-checking:operation:free-domain-name-check");
}

const freeGeneratedNameCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule free-generated-name
 *
 * @intent Checks the rule free-generated-name across the whole set
 * @see urn:urn-smith:contract-checking:operation:free-generated-name-check
 */
export function freeGeneratedNameCheck(input: SetCheckInputFields): boolean {
  return freeGeneratedNameCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:free-generated-name-check", ...freeGeneratedNameCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:free-generated-name-check
 */
export function freeGeneratedNameCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.freeGeneratedNameCheck(input), "urn:urn-smith:contract-checking:operation:free-generated-name-check");
}

const freeKeyCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when the text does not hold constructor, prototype or __proto__
 *
 * @intent Checks the rule free-key
 * @see urn:urn-smith:contract-checking:operation:free-key-check
 */
export function freeKeyCheck(input: NameCheckInputFields): boolean {
  return freeKeyCheck$(rt.received(NameCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:free-key-check", ...freeKeyCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:free-key-check
 */
export function freeKeyCheck$(input: NameCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.freeKeyCheck(input), "urn:urn-smith:contract-checking:operation:free-key-check");
}

const identifiedContractCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule identified-contract
 *
 * @intent Checks the rule identified-contract across the whole set
 * @see urn:urn-smith:contract-checking:operation:identified-contract-check
 */
export function identifiedContractCheck(input: SetCheckInputFields): boolean {
  return identifiedContractCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:identified-contract-check", ...identifiedContractCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:identified-contract-check
 */
export function identifiedContractCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.identifiedContractCheck(input), "urn:urn-smith:contract-checking:operation:identified-contract-check");
}

const identifierPropertyCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule identifier-property
 *
 * @intent Checks the rule identifier-property across the whole set
 * @see urn:urn-smith:contract-checking:operation:identifier-property-check
 */
export function identifierPropertyCheck(input: SetCheckInputFields): boolean {
  return identifierPropertyCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:identifier-property-check", ...identifierPropertyCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:identifier-property-check
 */
export function identifierPropertyCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.identifierPropertyCheck(input), "urn:urn-smith:contract-checking:operation:identifier-property-check");
}

const knownPartCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule known-part
 *
 * @intent Checks the rule known-part across the whole set
 * @see urn:urn-smith:contract-checking:operation:known-part-check
 */
export function knownPartCheck(input: SetCheckInputFields): boolean {
  return knownPartCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:known-part-check", ...knownPartCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:known-part-check
 */
export function knownPartCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.knownPartCheck(input), "urn:urn-smith:contract-checking:operation:known-part-check");
}

const listedContractCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule listed-contract
 *
 * @intent Checks the rule listed-contract across the whole set
 * @see urn:urn-smith:contract-checking:operation:listed-contract-check
 */
export function listedContractCheck(input: SetCheckInputFields): boolean {
  return listedContractCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:listed-contract-check", ...listedContractCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:listed-contract-check
 */
export function listedContractCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.listedContractCheck(input), "urn:urn-smith:contract-checking:operation:listed-contract-check");
}

const loadedContractCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule loaded-contract
 *
 * @intent Checks the rule loaded-contract across the whole set
 * @see urn:urn-smith:contract-checking:operation:loaded-contract-check
 */
export function loadedContractCheck(input: SetCheckInputFields): boolean {
  return loadedContractCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:loaded-contract-check", ...loadedContractCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:loaded-contract-check
 */
export function loadedContractCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.loadedContractCheck(input), "urn:urn-smith:contract-checking:operation:loaded-contract-check");
}

const messageParametersCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule message-parameters
 *
 * @intent Checks the rule message-parameters across the whole set
 * @see urn:urn-smith:contract-checking:operation:message-parameters-check
 */
export function messageParametersCheck(input: SetCheckInputFields): boolean {
  return messageParametersCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:message-parameters-check", ...messageParametersCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:message-parameters-check
 */
export function messageParametersCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.messageParametersCheck(input), "urn:urn-smith:contract-checking:operation:message-parameters-check");
}

const namedContractCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule named-contract
 *
 * @intent Checks the rule named-contract across the whole set
 * @see urn:urn-smith:contract-checking:operation:named-contract-check
 */
export function namedContractCheck(input: SetCheckInputFields): boolean {
  return namedContractCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:named-contract-check", ...namedContractCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:named-contract-check
 */
export function namedContractCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.namedContractCheck(input), "urn:urn-smith:contract-checking:operation:named-contract-check");
}

const oneFilePerContractCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule one-file-per-contract
 *
 * @intent Checks the rule one-file-per-contract across the whole set
 * @see urn:urn-smith:contract-checking:operation:one-file-per-contract-check
 */
export function oneFilePerContractCheck(input: SetCheckInputFields): boolean {
  return oneFilePerContractCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:one-file-per-contract-check", ...oneFilePerContractCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:one-file-per-contract-check
 */
export function oneFilePerContractCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.oneFilePerContractCheck(input), "urn:urn-smith:contract-checking:operation:one-file-per-contract-check");
}

const parseRuleInCoreCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule parse-rule-in-core
 *
 * @intent Checks the rule parse-rule-in-core across the whole set
 * @see urn:urn-smith:contract-checking:operation:parse-rule-in-core-check
 */
export function parseRuleInCoreCheck(input: SetCheckInputFields): boolean {
  return parseRuleInCoreCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:parse-rule-in-core-check", ...parseRuleInCoreCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:parse-rule-in-core-check
 */
export function parseRuleInCoreCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.parseRuleInCoreCheck(input), "urn:urn-smith:contract-checking:operation:parse-rule-in-core-check");
}

const pinnedVersionCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule pinned-version
 *
 * @intent Checks the rule pinned-version across the whole set
 * @see urn:urn-smith:contract-checking:operation:pinned-version-check
 */
export function pinnedVersionCheck(input: SetCheckInputFields): boolean {
  return pinnedVersionCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:pinned-version-check", ...pinnedVersionCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:pinned-version-check
 */
export function pinnedVersionCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.pinnedVersionCheck(input), "urn:urn-smith:contract-checking:operation:pinned-version-check");
}

const plainDecimalCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule plain-decimal
 *
 * @intent Checks the rule plain-decimal across the whole set
 * @see urn:urn-smith:contract-checking:operation:plain-decimal-check
 */
export function plainDecimalCheck(input: SetCheckInputFields): boolean {
  return plainDecimalCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:plain-decimal-check", ...plainDecimalCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:plain-decimal-check
 */
export function plainDecimalCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.plainDecimalCheck(input), "urn:urn-smith:contract-checking:operation:plain-decimal-check");
}

const rightSectionCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule right-section
 *
 * @intent Checks the rule right-section across the whole set
 * @see urn:urn-smith:contract-checking:operation:right-section-check
 */
export function rightSectionCheck(input: SetCheckInputFields): boolean {
  return rightSectionCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:right-section-check", ...rightSectionCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:right-section-check
 */
export function rightSectionCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.rightSectionCheck(input), "urn:urn-smith:contract-checking:operation:right-section-check");
}

const ruleArgumentsCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule rule-arguments
 *
 * @intent Checks the rule rule-arguments across the whole set
 * @see urn:urn-smith:contract-checking:operation:rule-arguments-check
 */
export function ruleArgumentsCheck(input: SetCheckInputFields): boolean {
  return ruleArgumentsCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:rule-arguments-check", ...ruleArgumentsCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:rule-arguments-check
 */
export function ruleArgumentsCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.ruleArgumentsCheck(input), "urn:urn-smith:contract-checking:operation:rule-arguments-check");
}

const taggedVariantsCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule tagged-variants
 *
 * @intent Checks the rule tagged-variants across the whole set
 * @see urn:urn-smith:contract-checking:operation:tagged-variants-check
 */
export function taggedVariantsCheck(input: SetCheckInputFields): boolean {
  return taggedVariantsCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:tagged-variants-check", ...taggedVariantsCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:tagged-variants-check
 */
export function taggedVariantsCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.taggedVariantsCheck(input), "urn:urn-smith:contract-checking:operation:tagged-variants-check");
}

const typeArgumentsMatchCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule type-arguments-match
 *
 * @intent Checks the rule type-arguments-match across the whole set
 * @see urn:urn-smith:contract-checking:operation:type-arguments-match-check
 */
export function typeArgumentsMatchCheck(input: SetCheckInputFields): boolean {
  return typeArgumentsMatchCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:type-arguments-match-check", ...typeArgumentsMatchCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:type-arguments-match-check
 */
export function typeArgumentsMatchCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.typeArgumentsMatchCheck(input), "urn:urn-smith:contract-checking:operation:type-arguments-match-check");
}

const uniqueDomainCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule unique-domain
 *
 * @intent Checks the rule unique-domain across the whole set
 * @see urn:urn-smith:contract-checking:operation:unique-domain-check
 */
export function uniqueDomainCheck(input: SetCheckInputFields): boolean {
  return uniqueDomainCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:unique-domain-check", ...uniqueDomainCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:unique-domain-check
 */
export function uniqueDomainCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.uniqueDomainCheck(input), "urn:urn-smith:contract-checking:operation:unique-domain-check");
}

const typeWithStructureCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule type-with-structure
 *
 * @intent Checks the rule type-with-structure across the whole set
 * @see urn:urn-smith:contract-checking:operation:type-with-structure-check
 */
export function typeWithStructureCheck(input: SetCheckInputFields): boolean {
  return typeWithStructureCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:type-with-structure-check", ...typeWithStructureCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:type-with-structure-check
 */
export function typeWithStructureCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.typeWithStructureCheck(input), "urn:urn-smith:contract-checking:operation:type-with-structure-check");
}

const validYamlCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no file of the set breaks the rule valid-yaml
 *
 * @intent Checks the rule valid-yaml across the whole set
 * @see urn:urn-smith:contract-checking:operation:valid-yaml-check
 */
export function validYamlCheck(input: SetCheckInputFields): boolean {
  return validYamlCheck$(rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:valid-yaml-check", ...validYamlCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:contract-checking:operation:valid-yaml-check
 */
export function validYamlCheck$(input: SetCheckInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.validYamlCheck(input), "urn:urn-smith:contract-checking:operation:valid-yaml-check");
}

const problemsOfSet$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * Each problem that check finds in a set of contract files, with its message
 *
 * @intent Lets a scenario read what check tells an author
 * @see urn:urn-smith:contract-checking:operation:problems-of-set
 */
export function problemsOfSet(input: SetCheckInputFields): FoundProblems {
  input = rt.received(SetCheckInputSchema, input, "urn:urn-smith:contract-checking:operation:problems-of-set", ...problemsOfSet$rules);
  return rt.returned(FoundProblemsSchema, implementation.problemsOfSet(input), "urn:urn-smith:contract-checking:operation:problems-of-set");
}
