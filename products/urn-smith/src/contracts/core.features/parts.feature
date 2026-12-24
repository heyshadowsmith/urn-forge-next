Feature: parts
  The calendar date and clock time of the timestamp in the zone.

  Scenario: The start of 1970
    When I run "urn:urn-smith:core:operation:parts" with:
      """
      {"at": {"seconds": 0}, "zone": "+00:00"}
      """
    Then the output is "result":
      """
      {"year": 1970, "month": 1, "day": 1, "hour": 0, "minute": 0, "second": 0, "weekday": 4, "day-of-year": 1}
      """

  Scenario: A leap day in Kolkata
    When I run "urn:urn-smith:core:operation:parts" with:
      """
      {"at": {"seconds": 1709206215.5}, "zone": "Asia/Kolkata"}
      """
    Then the output is "result":
      """
      {"year": 2024, "month": 2, "day": 29, "hour": 17, "minute": 0, "second": 15.5, "weekday": 4, "day-of-year": 60}
      """

  Scenario: Half a second before 1970
    When I run "urn:urn-smith:core:operation:parts" with:
      """
      {"at": {"seconds": -0.5}, "zone": "+00:00"}
      """
    Then the output is "result":
      """
      {"year": 1969, "month": 12, "day": 31, "hour": 23, "minute": 59, "second": 59.5, "weekday": 3, "day-of-year": 365}
      """

  Scenario: An offset with seconds
    When I run "urn:urn-smith:core:operation:parts" with:
      """
      {"at": {"seconds": 0}, "zone": "Africa/Monrovia"}
      """
    Then the output is "result":
      """
      {"year": 1969, "month": 12, "day": 31, "hour": 23, "minute": 15, "second": 30, "weekday": 3, "day-of-year": 365}
      """

  Scenario: The last day of a leap year
    When I run "urn:urn-smith:core:operation:parts" with:
      """
      {"at": {"seconds": 1735646400}, "zone": "-03:00"}
      """
    Then the output is "result":
      """
      {"year": 2024, "month": 12, "day": 31, "hour": 9, "minute": 0, "second": 0, "weekday": 2, "day-of-year": 366}
      """

  Scenario: New York before it had a standard time
    When I run "urn:urn-smith:core:operation:parts" with:
      """
      {"at": {"seconds": -3786825600}, "zone": "America/New_York"}
      """
    Then the output is "result":
      """
      {"year": 1849, "month": 12, "day": 31, "hour": 19, "minute": 3, "second": 58, "weekday": 1, "day-of-year": 365}
      """
