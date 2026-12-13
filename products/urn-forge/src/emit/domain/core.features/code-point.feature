Feature: code-point
  The code point of a text of one code point.

  Scenario: A letter
    When I run "urn:urn-forge:core:operation:code-point" with:
      """
      {"text": "A"}
      """
    Then the output is "result":
      """
      65
      """

  Scenario: A code point outside the basic plane
    When I run "urn:urn-forge:core:operation:code-point" with:
      """
      {"text": "😀"}
      """
    Then the output is "result":
      """
      128512
      """

  Scenario: An empty text
    When I run "urn:urn-forge:core:operation:code-point" with:
      """
      {"text": ""}
      """
    Then the run fails

  Scenario: Two code points
    When I run "urn:urn-forge:core:operation:code-point" with:
      """
      {"text": "ab"}
      """
    Then the run fails
