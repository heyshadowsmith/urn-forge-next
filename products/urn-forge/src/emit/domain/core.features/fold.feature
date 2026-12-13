Feature: fold
  The text with each code point mapped by Unicode simple case folding.

  Scenario: Capital letters
    When I run "urn:urn-forge:core:operation:fold" with:
      """
      {"text": "ABC"}
      """
    Then the output is "result":
      """
      "abc"
      """

  Scenario: A capital sigma
    When I run "urn:urn-forge:core:operation:fold" with:
      """
      {"text": "Σ1"}
      """
    Then the output is "result":
      """
      "σ1"
      """

  Scenario: A sharp s keeps its one code point
    When I run "urn:urn-forge:core:operation:fold" with:
      """
      {"text": "ß"}
      """
    Then the output is "result":
      """
      "ß"
      """
