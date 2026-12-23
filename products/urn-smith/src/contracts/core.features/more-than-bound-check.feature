Feature: more-than-bound-check
  True when the value is more than the bound.

  Scenario: The value is above the bound
    When I run "urn:urn-smith:core:operation:more-than-bound-check" with:
      """
      {"value": 5.1, "bound": 5}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The value is the bound
    When I run "urn:urn-smith:core:operation:more-than-bound-check" with:
      """
      {"value": 5, "bound": 5}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The value is below the bound
    When I run "urn:urn-smith:core:operation:more-than-bound-check" with:
      """
      {"value": 4, "bound": 5}
      """
    Then the output is "result":
      """
      false
      """
