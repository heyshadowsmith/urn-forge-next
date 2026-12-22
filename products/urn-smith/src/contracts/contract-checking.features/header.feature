Feature: header
  The header of a contract and its sections.

  Scenario: A namespace of one character is refused
    When I check a "urn:urn-smith:contract-checking:definition:namespace" with:
      """
      a
      """
    Then the value is refused by "urn:urn-smith:core:rule:at-least-characters"

  Scenario: A namespace of 33 characters is refused
    When I check a "urn:urn-smith:contract-checking:definition:namespace" with:
      """
      aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
      """
    Then the value is refused by "urn:urn-smith:core:rule:at-most-characters"

  Scenario: A namespace with a capital letter is refused
    When I check a "urn:urn-smith:contract-checking:definition:namespace" with:
      """
      Acme
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A namespace with two hyphens in a row is refused
    When I check a "urn:urn-smith:contract-checking:definition:namespace" with:
      """
      acme--co
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A namespace that ends with a hyphen is refused
    When I check a "urn:urn-smith:contract-checking:definition:namespace" with:
      """
      acme-
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A namespace that starts with a digit is refused
    When I check a "urn:urn-smith:contract-checking:definition:namespace" with:
      """
      1acme
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A namespace with a word that starts with a digit is refused
    When I check a "urn:urn-smith:contract-checking:definition:namespace" with:
      """
      acme-2x
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A domain of 64 characters is refused
    When I check a "urn:urn-smith:contract-checking:definition:name" with:
      """
      aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
      """
    Then the value is refused by "urn:urn-smith:core:rule:at-most-characters"

  Scenario: A domain with a capital letter is refused
    When I check a "urn:urn-smith:contract-checking:definition:name" with:
      """
      Billing
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A version with two numbers is refused
    When I check a "urn:urn-smith:contract-checking:definition:version" with:
      """
      "1.2"
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A version with a suffix is refused
    When I check a "urn:urn-smith:contract-checking:definition:version" with:
      """
      1.2.3-beta
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A version with a leading zero is refused
    When I check a "urn:urn-smith:contract-checking:definition:version" with:
      """
      01.2.3
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A version with a v before it is refused
    When I check a "urn:urn-smith:contract-checking:definition:version" with:
      """
      v1.2.3
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A version with four numbers is refused
    When I check a "urn:urn-smith:contract-checking:definition:version" with:
      """
      "1.2.3.4"
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A text of only spaces is refused
    When I check a "urn:urn-smith:contract-checking:definition:text" with:
      """
      "  "
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A text of two lines is refused
    When I check a "urn:urn-smith:contract-checking:definition:text" with:
      """
      "two\nlines"
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A header with a compatibility setting is refused
    When I check a "urn:urn-smith:contract-checking:definition:contract-header" with:
      """
      namespace: acme
      domain: billing
      version: 1.0.0
      description: The invoices of a customer
      intent: Bills each customer once for each order
      compatibility:
        callers: refuse-unknown
      """
    Then the value is refused by "urn:urn-smith:core:rule:known-key"

  Scenario: A contract with no uses and no rules is refused
    When I check a "urn:urn-smith:contract-checking:definition:domain-contract" with:
      """
      contract:
        namespace: acme
        domain: billing
        version: 1.0.0
        description: The invoices of a customer
        intent: Bills each customer once for each order
      definitions: none
      operations: none
      """
    Then the value is refused by "urn:urn-smith:core:rule:required-properties"

  Scenario: A section that is neither a map nor none is refused
    When I check a "urn:urn-smith:contract-checking:definition:uses-or-none" with:
      """
      nothing
      """
    Then the value is refused by "urn:urn-smith:core:rule:one-of-choices"

  Scenario: The name constructor is refused
    When I check a "urn:urn-smith:contract-checking:definition:name" with:
      """
      constructor
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:free-key"

  Scenario: The name prototype is refused
    When I check a "urn:urn-smith:contract-checking:definition:name" with:
      """
      prototype
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:free-key"

  Scenario: A name that holds prototype is refused
    When I check a "urn:urn-smith:contract-checking:definition:name" with:
      """
      prototype-lab
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:free-key"

  Scenario: A namespace that holds constructor is refused
    When I check a "urn:urn-smith:contract-checking:definition:namespace" with:
      """
      constructors
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:free-key"

  Scenario: A name that no built-in object property has passes
    When I run "urn:urn-smith:contract-checking:operation:free-key-check" with:
      """
      value: amount
      """
    Then the output is "result":
      """
      true
      """
