Feature: standard-format-check
  True when the text has the standard format.

  Scenario: A date
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "2024-02-29", "format": "date"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A day that is not in the calendar
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "2023-02-29", "format": "date"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A date is no email address
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "2024-02-29", "format": "email"}
      """
    Then the output is "result":
      """
      false
      """
