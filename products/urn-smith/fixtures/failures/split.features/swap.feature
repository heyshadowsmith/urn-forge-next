Feature: swap
  The pair with left and right swapped, given and expected as plain numbers.

  Scenario: A decimal and a whole number
    When I run "urn:acme:split:operation:swap" with:
      """
      left: 1.5
      right: 2
      """
    Then the output is "result":
      """
      left: 2
      right: 1.5
      """
