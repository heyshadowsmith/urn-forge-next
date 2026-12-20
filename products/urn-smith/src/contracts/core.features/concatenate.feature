Feature: concatenate
  The left text followed by the right text.

  Scenario: Two words
    When I run "urn:urn-smith:core:operation:concatenate" with:
      """
      {"left": "ab", "right": "cd"}
      """
    Then the output is "result":
      """
      "abcd"
      """

  Scenario: An empty right
    When I run "urn:urn-smith:core:operation:concatenate" with:
      """
      {"left": "ab", "right": ""}
      """
    Then the output is "result":
      """
      "ab"
      """
