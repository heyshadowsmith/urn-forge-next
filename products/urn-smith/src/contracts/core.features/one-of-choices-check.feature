Feature: one-of-choices-check
  True when the value is one of the choices.

  Scenario: The value is the second choice
    When I run "urn:urn-smith:core:operation:one-of-choices-check" with:
      """
      {"value": "b", "choices": ["a", "b"]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The value is no choice
    When I run "urn:urn-smith:core:operation:one-of-choices-check" with:
      """
      {"value": "c", "choices": ["a", "b"]}
      """
    Then the output is "result":
      """
      false
      """
