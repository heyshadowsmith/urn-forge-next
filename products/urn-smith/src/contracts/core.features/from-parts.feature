Feature: from-parts
  The timestamp of a calendar date and clock time in the zone.

  Scenario: A leap day in Kolkata
    When I run "urn:urn-smith:core:operation:from-parts" with:
      """
      {"parts": {"year": 2024, "month": 2, "day": 29, "hour": 17, "minute": 0, "second": 15.5, "weekday": 4, "day-of-year": 60}, "zone": "Asia/Kolkata"}
      """
    Then the output is "result":
      """
      {"seconds": 1709206215.5}
      """

  Scenario: Half past the hour in Kolkata
    When I run "urn:urn-smith:core:operation:from-parts" with:
      """
      {"parts": {"year": 2024, "month": 2, "day": 29, "hour": 17, "minute": 30, "second": 15.5, "weekday": 4, "day-of-year": 60}, "zone": "Asia/Kolkata"}
      """
    Then the output is "result":
      """
      {"seconds": 1709208015.5}
      """

  Scenario: A time that happens twice in Berlin
    When I run "urn:urn-smith:core:operation:from-parts" with:
      """
      {"parts": {"year": 2024, "month": 10, "day": 27, "hour": 2, "minute": 30, "second": 0, "weekday": 7, "day-of-year": 301}, "zone": "Europe/Berlin"}
      """
    Then the run fails

  Scenario: A time that does not exist in Berlin
    When I run "urn:urn-smith:core:operation:from-parts" with:
      """
      {"parts": {"year": 2024, "month": 3, "day": 31, "hour": 2, "minute": 30, "second": 0, "weekday": 7, "day-of-year": 91}, "zone": "Europe/Berlin"}
      """
    Then the run fails

  Scenario: A time that does not exist in New York
    When I run "urn:urn-smith:core:operation:from-parts" with:
      """
      {"parts": {"year": 2024, "month": 3, "day": 10, "hour": 2, "minute": 30, "second": 0, "weekday": 7, "day-of-year": 70}, "zone": "America/New_York"}
      """
    Then the run fails

  Scenario: A time that happens twice in New York
    When I run "urn:urn-smith:core:operation:from-parts" with:
      """
      {"parts": {"year": 2024, "month": 11, "day": 3, "hour": 1, "minute": 30, "second": 0, "weekday": 7, "day-of-year": 308}, "zone": "America/New_York"}
      """
    Then the run fails

  Scenario: A day that does not exist
    When I run "urn:urn-smith:core:operation:from-parts" with:
      """
      {"parts": {"year": 2023, "month": 2, "day": 29, "hour": 0, "minute": 0, "second": 0, "weekday": 3, "day-of-year": 60}, "zone": "+00:00"}
      """
    Then the run fails

  Scenario: The first year
    When I run "urn:urn-smith:core:operation:from-parts" with:
      """
      {"parts": {"year": 1, "month": 7, "day": 1, "hour": 12, "minute": 0, "second": 0, "weekday": 7, "day-of-year": 182}, "zone": "+00:00"}
      """
    Then the output is "result":
      """
      {"seconds": -62119915200}
      """

  Scenario: The last year
    When I run "urn:urn-smith:core:operation:from-parts" with:
      """
      {"parts": {"year": 9999, "month": 7, "day": 1, "hour": 12, "minute": 0, "second": 0, "weekday": 4, "day-of-year": 182}, "zone": "+00:00"}
      """
    Then the output is "result":
      """
      {"seconds": 253386446400}
      """

  Scenario: The first moment of a year
    When I run "urn:urn-smith:core:operation:from-parts" with:
      """
      {"parts": {"year": 2024, "month": 1, "day": 1, "hour": 0, "minute": 0, "second": 0, "weekday": 1, "day-of-year": 1}, "zone": "+00:00"}
      """
    Then the output is "result":
      """
      {"seconds": 1704067200}
      """

  Scenario: The last moment of a leap year
    When I run "urn:urn-smith:core:operation:from-parts" with:
      """
      {"parts": {"year": 2024, "month": 12, "day": 31, "hour": 23, "minute": 59, "second": 59.999999999, "weekday": 2, "day-of-year": 366}, "zone": "+00:00"}
      """
    Then the output is "result":
      """
      {"seconds": 1735689599.999999999}
      """
