Feature: at-most-characters-check
  True when the text has the count of code points or fewer.

  Scenario: A text with the count, though its emoji takes two code units
    When I run "urn:urn-smith:core:operation:at-most-characters-check" with:
      """
      {"value": "😀", "count": 1}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A text with fewer than the count
    When I run "urn:urn-smith:core:operation:at-most-characters-check" with:
      """
      {"value": "", "count": 1}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A text with more than the count
    When I run "urn:urn-smith:core:operation:at-most-characters-check" with:
      """
      {"value": "ab", "count": 1}
      """
    Then the output is "result":
      """
      false
      """
