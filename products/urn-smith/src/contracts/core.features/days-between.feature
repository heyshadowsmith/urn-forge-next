Feature: days-between
  The number of days from the start date to the end date, by the calendar alone.

  Scenario: One night
    When I run "urn:urn-smith:core:operation:days-between" with:
      """
      {"start": "2026-03-01", "end": "2026-03-02"}
      """
    Then the output is "result":
      """
      1
      """

  Scenario: The same day
    When I run "urn:urn-smith:core:operation:days-between" with:
      """
      {"start": "2026-03-01", "end": "2026-03-01"}
      """
    Then the output is "result":
      """
      0
      """

  Scenario: An earlier end gives a number below zero
    When I run "urn:urn-smith:core:operation:days-between" with:
      """
      {"start": "2026-03-04", "end": "2026-03-01"}
      """
    Then the output is "result":
      """
      -3
      """

  Scenario: Across a leap day
    When I run "urn:urn-smith:core:operation:days-between" with:
      """
      {"start": "2028-02-28", "end": "2028-03-01"}
      """
    Then the output is "result":
      """
      2
      """

  Scenario: Across the end of February in a year that is not a leap year
    When I run "urn:urn-smith:core:operation:days-between" with:
      """
      {"start": "2100-02-28", "end": "2100-03-01"}
      """
    Then the output is "result":
      """
      1
      """

  Scenario: Across a new year
    When I run "urn:urn-smith:core:operation:days-between" with:
      """
      {"start": "2026-12-20", "end": "2027-01-03"}
      """
    Then the output is "result":
      """
      14
      """

  Scenario: Across a change of the clocks each day still counts as one
    When I run "urn:urn-smith:core:operation:days-between" with:
      """
      {"start": "2027-03-13", "end": "2027-03-15"}
      """
    Then the output is "result":
      """
      2
      """

  Scenario: The first and the last date
    When I run "urn:urn-smith:core:operation:days-between" with:
      """
      {"start": "0001-01-01", "end": "9999-12-31"}
      """
    Then the output is "result":
      """
      3652058
      """

  Scenario: A start that does not exist
    When I run "urn:urn-smith:core:operation:days-between" with:
      """
      {"start": "2026-02-30", "end": "2026-03-01"}
      """
    Then the run fails with the reason "2026-02-30 is not a date from 0001-01-01 to 9999-12-31"

  Scenario: An end that is a date-time
    When I run "urn:urn-smith:core:operation:days-between" with:
      """
      {"start": "2026-03-01", "end": "2026-03-02T00:00:00Z"}
      """
    Then the run fails with the reason "2026-03-02T00:00:00Z is not a date from 0001-01-01 to 9999-12-31"
