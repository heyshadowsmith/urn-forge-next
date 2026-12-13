Feature: to-decimal
  The decimal that the text writes.

  Scenario: A fraction
    When I run "urn:urn-forge:core:operation:to-decimal" with:
      """
      {"text": "1.50"}
      """
    Then the output is "result":
      """
      1.5
      """

  Scenario: A negative number
    When I run "urn:urn-forge:core:operation:to-decimal" with:
      """
      {"text": "-2"}
      """
    Then the output is "result":
      """
      -2
      """

  Scenario: A word
    When I run "urn:urn-forge:core:operation:to-decimal" with:
      """
      {"text": "abc"}
      """
    Then the run fails

  Scenario: An exponent
    When I run "urn:urn-forge:core:operation:to-decimal" with:
      """
      {"text": "1e5"}
      """
    Then the run fails
