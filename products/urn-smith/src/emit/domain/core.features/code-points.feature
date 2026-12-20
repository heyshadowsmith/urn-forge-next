Feature: code-points
  The code points of the text in order.

  Scenario: A code point outside the basic plane is one character
    When I run "urn:urn-smith:core:operation:code-points" with:
      """
      {"text": "a😀b"}
      """
    Then the output is "result":
      """
      ["a", "😀", "b"]
      """

  Scenario: An empty text
    When I run "urn:urn-smith:core:operation:code-points" with:
      """
      {"text": ""}
      """
    Then the output is "result":
      """
      []
      """
