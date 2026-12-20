Feature: required-properties-check
  True when the object has each of the properties.

  Scenario: Each property is there
    When I run "urn:urn-smith:core:operation:required-properties-check" with:
      """
      {"value": {"a": 1, "b": 2}, "properties": ["a", "b"]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A property is missing
    When I run "urn:urn-smith:core:operation:required-properties-check" with:
      """
      {"value": {"a": 1}, "properties": ["a", "b"]}
      """
    Then the output is "result":
      """
      false
      """
