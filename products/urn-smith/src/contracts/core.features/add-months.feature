Feature: add-months
  The date with the same day a whole number of months later, or earlier.

  Scenario: A year later on the same day
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "2026-12-27", "months": 12, "missing-day": "last-day"}
      """
    Then the output is "result":
      """
      "2027-12-27"
      """

  Scenario: Five years after a leap day, with the last day
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "2028-02-29", "months": 60, "missing-day": "last-day"}
      """
    Then the output is "result":
      """
      "2033-02-28"
      """

  Scenario: Five years after a leap day, with the first of the next month
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "2028-02-29", "months": 60, "missing-day": "first-of-next-month"}
      """
    Then the output is "result":
      """
      "2033-03-01"
      """

  Scenario: Four years after a leap day
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "2028-02-29", "months": 48, "missing-day": "reject"}
      """
    Then the output is "result":
      """
      "2032-02-29"
      """

  Scenario: A month after January 31
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "2027-01-31", "months": 1, "missing-day": "last-day"}
      """
    Then the output is "result":
      """
      "2027-02-28"
      """

  Scenario: A month back from March 31, with the first of the next month
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "2027-03-31", "months": -1, "missing-day": "first-of-next-month"}
      """
    Then the output is "result":
      """
      "2027-03-01"
      """

  Scenario: A month back over a new year
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "2027-01-15", "months": -1, "missing-day": "reject"}
      """
    Then the output is "result":
      """
      "2026-12-15"
      """

  Scenario: No months
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "2026-12-31", "months": 0, "missing-day": "reject"}
      """
    Then the output is "result":
      """
      "2026-12-31"
      """

  Scenario: A year below 1000
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "0099-12-31", "months": 1, "missing-day": "last-day"}
      """
    Then the output is "result":
      """
      "0100-01-31"
      """

  Scenario: The last date
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "9999-11-30", "months": 1, "missing-day": "last-day"}
      """
    Then the output is "result":
      """
      "9999-12-30"
      """

  Scenario: The last day of the last year
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "9998-12-31", "months": 12, "missing-day": "last-day"}
      """
    Then the output is "result":
      """
      "9999-12-31"
      """

  Scenario: Back to the first date
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "0002-01-01", "months": -12, "missing-day": "last-day"}
      """
    Then the output is "result":
      """
      "0001-01-01"
      """

  Scenario: A day that the month does not have, with reject
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "2027-01-31", "months": 1, "missing-day": "reject"}
      """
    Then the run fails with the reason "2027-01-31 and 1 months give a day that the month does not have"

  Scenario: The day right after the end of the month, with reject
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "2027-08-31", "months": 1, "missing-day": "reject"}
      """
    Then the run fails with the reason "2027-08-31 and 1 months give a day that the month does not have"

  Scenario: More months than any date has
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "2027-01-31", "months": 9000000000, "missing-day": "last-day"}
      """
    Then the run fails with the reason "2027-01-31 and 9000000000 months give a date outside the years 0001 to 9999"

  Scenario: A part of a month
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "2027-01-31", "months": 1.5, "missing-day": "last-day"}
      """
    Then the run fails with the reason "1.5 is not a whole number of months"

  Scenario: Past the last date
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "9999-12-31", "months": 1, "missing-day": "last-day"}
      """
    Then the run fails with the reason "9999-12-31 and 1 months give a date outside the years 0001 to 9999"

  Scenario: Before the first date
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "0001-01-01", "months": -1, "missing-day": "last-day"}
      """
    Then the run fails with the reason "0001-01-01 and -1 months give a date outside the years 0001 to 9999"

  Scenario: Another choice
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "2027-01-31", "months": 1, "missing-day": "month-end"}
      """
    Then the run fails with the reason "month-end is not last-day, first-of-next-month or reject"

  Scenario: A date that does not exist
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "2026-02-29", "months": 1, "missing-day": "last-day"}
      """
    Then the run fails with the reason "2026-02-29 is not a date from 0001-01-01 to 9999-12-31"

  Scenario: A date in the year 0000
    When I run "urn:urn-smith:core:operation:add-months" with:
      """
      {"date": "0000-12-31", "months": 1, "missing-day": "last-day"}
      """
    Then the run fails with the reason "0000-12-31 is not a date from 0001-01-01 to 9999-12-31"
