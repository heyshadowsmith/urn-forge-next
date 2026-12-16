Feature: even-number
  A number that 2 divides.

  Scenario: An odd number is refused
    When I check a "urn:acme:parity:definition:even-number" with:
      """
      3
      """
    Then the value is refused by "urn:acme:parity:rule:even"
