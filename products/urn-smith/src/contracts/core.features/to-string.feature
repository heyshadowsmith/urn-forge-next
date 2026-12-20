Feature: to-string
  The shortest exact text of the decimal.

  Scenario: A fraction
    When I run "urn:urn-smith:core:operation:to-string" with:
      """
      {"value": 1.5}
      """
    Then the output is "result":
      """
      "1.5"
      """

  Scenario: A negative fraction
    When I run "urn:urn-smith:core:operation:to-string" with:
      """
      {"value": -0.25}
      """
    Then the output is "result":
      """
      "-0.25"
      """

  Scenario: A whole number
    When I run "urn:urn-smith:core:operation:to-string" with:
      """
      {"value": 100}
      """
    Then the output is "result":
      """
      "100"
      """
