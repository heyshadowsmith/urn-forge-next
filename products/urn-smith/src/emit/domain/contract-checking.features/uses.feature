Feature: uses
  The contracts that a contract uses, each at an exact version.

  Scenario: A contract URN with no domain is refused
    When I check a "urn:urn-smith:contract-checking:definition:uses" with:
      """
      urn:acme: 2.1.0
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A URN of a part is refused
    When I check a "urn:urn-smith:contract-checking:definition:uses" with:
      """
      urn:acme:catalog:definition:sku-code: 2.1.0
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A version with one number is refused
    When I check a "urn:urn-smith:contract-checking:definition:uses" with:
      """
      urn:acme:catalog: '2'
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A version with a suffix is refused
    When I check a "urn:urn-smith:contract-checking:definition:uses" with:
      """
      urn:acme:catalog: 2.1.0-beta
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A version range is refused
    When I check a "urn:urn-smith:contract-checking:definition:uses" with:
      """
      urn:acme:catalog: ^2.1.0
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"
