Feature: negate
  The decimal with its sign changed.

  Scenario: A positive decimal
    When I run "urn:urn-forge:core:operation:negate" with:
      """
      {"value": 2}
      """
    Then the output is "result":
      """
      -2
      """

  Scenario: A negative fraction
    When I run "urn:urn-forge:core:operation:negate" with:
      """
      {"value": -1.5}
      """
    Then the output is "result":
      """
      1.5
      """
