Feature: at-most-fraction-digits-check
  True when the value has at most the digits after the point.

  Scenario: Two digits when two are allowed
    When I run "urn:urn-smith:core:operation:at-most-fraction-digits-check" with:
      """
      {"value": 1.25, "digits": 2}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: No digits when two are allowed
    When I run "urn:urn-smith:core:operation:at-most-fraction-digits-check" with:
      """
      {"value": 3, "digits": 2}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Three digits when two are allowed
    When I run "urn:urn-smith:core:operation:at-most-fraction-digits-check" with:
      """
      {"value": 1.125, "digits": 2}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: One digit when no digit is allowed
    When I run "urn:urn-smith:core:operation:at-most-fraction-digits-check" with:
      """
      {"value": 1.5, "digits": 0}
      """
    Then the output is "result":
      """
      false
      """
