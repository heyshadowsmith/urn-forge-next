Feature: add
  The exact sum of two decimals.

  Scenario: A fraction and a whole number
    When I run "urn:urn-forge:core:operation:add" with:
      """
      {"left": 1.5, "right": 2}
      """
    Then the output is "result":
      """
      3.5
      """

  Scenario: A negative and a positive
    When I run "urn:urn-forge:core:operation:add" with:
      """
      {"left": -0.25, "right": 0.5}
      """
    Then the output is "result":
      """
      0.25
      """
