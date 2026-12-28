Feature: add-days
  The date that is a whole number of days after a date, or before it.

  Scenario: The day after the end of a month
    When I run "urn:urn-smith:core:operation:add-days" with:
      """
      {"date": "2026-01-31", "days": 1}
      """
    Then the output is "result":
      """
      "2026-02-01"
      """

  Scenario: Into a leap day
    When I run "urn:urn-smith:core:operation:add-days" with:
      """
      {"date": "2028-02-28", "days": 1}
      """
    Then the output is "result":
      """
      "2028-02-29"
      """

  Scenario: Over the end of February in a year that is not a leap year
    When I run "urn:urn-smith:core:operation:add-days" with:
      """
      {"date": "2027-02-28", "days": 1}
      """
    Then the output is "result":
      """
      "2027-03-01"
      """

  Scenario: Over a new year
    When I run "urn:urn-smith:core:operation:add-days" with:
      """
      {"date": "2026-12-20", "days": 14}
      """
    Then the output is "result":
      """
      "2027-01-03"
      """

  Scenario: Back over the end of a month
    When I run "urn:urn-smith:core:operation:add-days" with:
      """
      {"date": "2026-03-01", "days": -1}
      """
    Then the output is "result":
      """
      "2026-02-28"
      """

  Scenario: No days
    When I run "urn:urn-smith:core:operation:add-days" with:
      """
      {"date": "2026-03-01", "days": 0}
      """
    Then the output is "result":
      """
      "2026-03-01"
      """

  Scenario: A year below 1000 keeps four digits
    When I run "urn:urn-smith:core:operation:add-days" with:
      """
      {"date": "0999-12-30", "days": 1}
      """
    Then the output is "result":
      """
      "0999-12-31"
      """

  Scenario: From the first date to the last
    When I run "urn:urn-smith:core:operation:add-days" with:
      """
      {"date": "0001-01-01", "days": 3652058}
      """
    Then the output is "result":
      """
      "9999-12-31"
      """

  Scenario: From the last date to the first
    When I run "urn:urn-smith:core:operation:add-days" with:
      """
      {"date": "9999-12-31", "days": -3652058}
      """
    Then the output is "result":
      """
      "0001-01-01"
      """

  Scenario: A part of a day
    When I run "urn:urn-smith:core:operation:add-days" with:
      """
      {"date": "2026-03-01", "days": 1.5}
      """
    Then the run fails with the reason "1.5 is not a whole number of days"

  Scenario: After the last date
    When I run "urn:urn-smith:core:operation:add-days" with:
      """
      {"date": "9999-12-31", "days": 1}
      """
    Then the run fails with the reason "9999-12-31 and 1 days give a date outside the years 0001 to 9999"

  Scenario: Before the first date
    When I run "urn:urn-smith:core:operation:add-days" with:
      """
      {"date": "0001-01-01", "days": -1}
      """
    Then the run fails with the reason "0001-01-01 and -1 days give a date outside the years 0001 to 9999"

  Scenario: A date that does not exist
    When I run "urn:urn-smith:core:operation:add-days" with:
      """
      {"date": "2026-02-29", "days": 1}
      """
    Then the run fails with the reason "2026-02-29 is not a date from 0001-01-01 to 9999-12-31"

  Scenario: A date in the year 0000
    When I run "urn:urn-smith:core:operation:add-days" with:
      """
      {"date": "0000-12-31", "days": 1}
      """
    Then the run fails with the reason "0000-12-31 is not a date from 0001-01-01 to 9999-12-31"
