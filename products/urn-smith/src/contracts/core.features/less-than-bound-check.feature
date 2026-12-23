Feature: less-than-bound-check
  True when the value is less than the bound.

  Scenario: The value is below the bound
    When I run "urn:urn-smith:core:operation:less-than-bound-check" with:
      """
      {"value": 4.9, "bound": 5}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The value is the bound
    When I run "urn:urn-smith:core:operation:less-than-bound-check" with:
      """
      {"value": 5, "bound": 5}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The value is above the bound
    When I run "urn:urn-smith:core:operation:less-than-bound-check" with:
      """
      {"value": 6, "bound": 5}
      """
    Then the output is "result":
      """
      false
      """
