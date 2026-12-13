Feature: multiply
  The exact product of two decimals.

  Scenario: A fraction and a whole number
    When I run "urn:urn-forge:core:operation:multiply" with:
      """
      {"left": 1.5, "right": 2}
      """
    Then the output is "result":
      """
      3
      """

  Scenario: Two fractions
    When I run "urn:urn-forge:core:operation:multiply" with:
      """
      {"left": 0.5, "right": 0.25}
      """
    Then the output is "result":
      """
      0.125
      """
