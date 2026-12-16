Feature: even-check
  True when 2 divides the value.

  Scenario: An even value
    When I run "urn:acme:parity:operation:even-check" with:
      """
      value: 4
      """
    Then the output is "result":
      """
      true
      """
