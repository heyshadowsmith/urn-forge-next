Feature: date
  The timestamp of the start of the day that a date text names, in the zone.

  Scenario: A day in winter in New York
    When I run "urn:urn-smith:core:operation:date" with:
      """
      {"text": "2024-03-10", "zone": "America/New_York"}
      """
    Then the output is "result":
      """
      {"seconds": 1710046800}
      """

  Scenario: A day in summer in London
    When I run "urn:urn-smith:core:operation:date" with:
      """
      {"text": "2024-07-01", "zone": "Europe/London"}
      """
    Then the output is "result":
      """
      {"seconds": 1719788400}
      """

  Scenario: A day in a fixed zone
    When I run "urn:urn-smith:core:operation:date" with:
      """
      {"text": "1970-01-02", "zone": "+05:30"}
      """
    Then the output is "result":
      """
      {"seconds": 66600}
      """

  Scenario: A day in a fixed zone behind UTC
    When I run "urn:urn-smith:core:operation:date" with:
      """
      {"text": "1970-01-01", "zone": "-01:00"}
      """
    Then the output is "result":
      """
      {"seconds": 3600}
      """

  Scenario: A day whose midnight does not exist
    When I run "urn:urn-smith:core:operation:date" with:
      """
      {"text": "2018-11-04", "zone": "America/Sao_Paulo"}
      """
    Then the output is "result":
      """
      {"seconds": 1541300400}
      """

  Scenario: A day whose midnight happens twice
    When I run "urn:urn-smith:core:operation:date" with:
      """
      {"text": "2023-11-05", "zone": "America/Havana"}
      """
    Then the output is "result":
      """
      {"seconds": 1699156800}
      """

  Scenario: A day that does not exist
    When I run "urn:urn-smith:core:operation:date" with:
      """
      {"text": "2023-02-29", "zone": "+00:00"}
      """
    Then the run fails

  Scenario: A zone that does not exist
    When I run "urn:urn-smith:core:operation:date" with:
      """
      {"text": "2024-01-01", "zone": "Nowhere/Land"}
      """
    Then the run fails

  Scenario: A zone that starts with a digit
    When I run "urn:urn-smith:core:operation:date" with:
      """
      {"text": "2024-01-01", "zone": "5x"}
      """
    Then the run fails

  Scenario: An offset without a colon
    When I run "urn:urn-smith:core:operation:date" with:
      """
      {"text": "2024-01-01", "zone": "+0530"}
      """
    Then the run fails

  Scenario: A day whose midnight happens twice starts at the first one
    When I run "urn:urn-smith:core:operation:date" with:
      """
      {"text": "2005-10-30", "zone": "America/St_Johns"}
      """
    Then the output is "result":
      """
      {"seconds": 1130639400}
      """

  Scenario: A day whose midnight is skipped starts when the clocks change
    When I run "urn:urn-smith:core:operation:date" with:
      """
      {"text": "1919-03-31", "zone": "America/Toronto"}
      """
    Then the output is "result":
      """
      {"seconds": -1601753400}
      """
