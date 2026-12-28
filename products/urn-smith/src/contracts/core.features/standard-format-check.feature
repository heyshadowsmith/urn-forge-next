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

  Scenario: A date, again
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "2024-12-31", "format": "date"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A leap day in a year divisible by 400
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "2000-02-29", "format": "date"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A leap day in a year divisible by 100 only
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "1900-02-29", "format": "date"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The last day of February in a year that is not a leap year
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "2023-02-28", "format": "date"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Month 13
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "2024-13-01", "format": "date"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Month 0
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "2024-00-10", "format": "date"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Day 0
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "2024-01-00", "format": "date"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: April 31
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "2024-04-31", "format": "date"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: January 31
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "2024-01-31", "format": "date"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A date with text after it
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "2024-01-01x", "format": "date"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A date-time
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "2024-01-01T00:00:00Z", "format": "date-time"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A date-time in lowercase
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "2024-01-01t00:00:00z", "format": "date-time"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A date-time with a fraction and an offset
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "2024-01-01T23:59:60.25+05:30", "format": "date-time"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A date-time on a day that does not exist
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "2024-02-30T00:00:00Z", "format": "date-time"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A date-time at hour 24
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "2024-01-01T24:00:00Z", "format": "date-time"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A time
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "12:00:00.5+01:00", "format": "time"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A time with no offset
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "12:00:00", "format": "time"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A UUID
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "123e4567-e89b-12d3-a456-426614174000", "format": "uuid"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A UUID with a letter that is not hexadecimal
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "123e4567-e89b-12d3-a456-42661417400g", "format": "uuid"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An email address
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "a.b@example.com", "format": "email"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An email address with a quoted local part
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "\"a b\"@example.com", "format": "email"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An email address with an address literal
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "a@[192.0.2.1]", "format": "email"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An email address with two at signs
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "a@@example.com", "format": "email"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A URI
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "https://example.com/a?b#c", "format": "uri"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A URI with an IPv6 host
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "http://[::1]/", "format": "uri"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A URI with no scheme
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "example.com", "format": "uri"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The first date
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "0001-01-01", "format": "date"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A date in the year 0000
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "0000-12-31", "format": "date"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A date-time in the year 0000
    When I run "urn:urn-smith:core:operation:standard-format-check" with:
      """
      {"value": "0000-12-31T23:59:59Z", "format": "date-time"}
      """
    Then the output is "result":
      """
      false
      """
