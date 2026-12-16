Feature: scale-of
  The number of digits after the point in the shortest exact form of the decimal.

  Scenario: Two digits
    When I run "urn:urn-smith:core:operation:scale-of" with:
      """
      {"value": 1.25}
      """
    Then the output is "result":
      """
      2
      """

  Scenario: A whole number
    When I run "urn:urn-smith:core:operation:scale-of" with:
      """
      {"value": 3}
      """
    Then the output is "result":
      """
      0
      """

  Scenario: A small fraction
    When I run "urn:urn-smith:core:operation:scale-of" with:
      """
      {"value": 0.001}
      """
    Then the output is "result":
      """
      3
      """
