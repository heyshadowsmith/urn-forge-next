Feature: power
  The base multiplied by itself exponent times.

  Scenario: A whole base
    When I run "urn:urn-smith:core:operation:power" with:
      """
      {"base": 2, "exponent": 10}
      """
    Then the output is "result":
      """
      1024
      """

  Scenario: A fraction
    When I run "urn:urn-smith:core:operation:power" with:
      """
      {"base": 1.5, "exponent": 2}
      """
    Then the output is "result":
      """
      2.25
      """

  Scenario: An exponent of 0
    When I run "urn:urn-smith:core:operation:power" with:
      """
      {"base": 7, "exponent": 0}
      """
    Then the output is "result":
      """
      1
      """
