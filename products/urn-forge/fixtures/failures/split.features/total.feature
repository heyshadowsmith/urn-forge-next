Feature: total
  The sum of two decimals, given as plain numbers.

  Scenario: A decimal and a whole number
    When I run "urn:acme:split:operation:total" with:
      """
      left: 1.5
      right: 2
      """
    Then the output is "result":
      """
      3.5
      """

  Scenario: Two decimals
    When I run "urn:acme:split:operation:total" with:
      """
      left: 0.25
      right: 0.5
      """
    Then the output is "result":
      """
      0.75
      """
