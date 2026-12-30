Feature: format-time
  The RFC 3339 text of the timestamp in the zone.

  Scenario: The start of 1970 in UTC
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 0}, "zone": "+00:00"}
      """
    Then the output is "result":
      """
      "1970-01-01T00:00:00Z"
      """

  Scenario: A fraction in Kolkata
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 1709206215.5}, "zone": "Asia/Kolkata"}
      """
    Then the output is "result":
      """
      "2024-02-29T17:00:15.5+05:30"
      """

  Scenario: A negative offset in New York
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 0}, "zone": "America/New_York"}
      """
    Then the output is "result":
      """
      "1969-12-31T19:00:00-05:00"
      """

  Scenario: The first year
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": -62135596800}, "zone": "+00:00"}
      """
    Then the output is "result":
      """
      "0001-01-01T00:00:00Z"
      """

  Scenario: An offset with seconds
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 0}, "zone": "Africa/Monrovia"}
      """
    Then the run fails

  Scenario: The second that the clocks of Prague go forward
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 1806195600}, "zone": "Europe/Prague"}
      """
    Then the output is "result":
      """
      "2027-03-28T03:00:00+02:00"
      """

  Scenario: The second before the clocks of Prague go forward on the last day of a month
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 1711846799}, "zone": "Europe/Prague"}
      """
    Then the output is "result":
      """
      "2024-03-31T01:59:59+01:00"
      """

  Scenario: The second that the clocks of Prague go forward on the last day of a month
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 1711846800}, "zone": "Europe/Prague"}
      """
    Then the output is "result":
      """
      "2024-03-31T03:00:00+02:00"
      """

  Scenario: Prague after the clocks go forward, when the next month starts on a Sunday
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 1869177600}, "zone": "Europe/Prague"}
      """
    Then the output is "result":
      """
      "2029-03-26T02:00:00+02:00"
      """

  Scenario: Prague before its first change of a year
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 1893456000}, "zone": "Europe/Prague"}
      """
    Then the output is "result":
      """
      "2030-01-01T01:00:00+01:00"
      """

  Scenario: Prague after its last change of a year
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 1924905600}, "zone": "Europe/Prague"}
      """
    Then the output is "result":
      """
      "2030-12-31T01:00:00+01:00"
      """

  Scenario: Sydney in the summer that joins two years
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 1924992000}, "zone": "Australia/Sydney"}
      """
    Then the output is "result":
      """
      "2031-01-01T11:00:00+11:00"
      """

  Scenario: Tokyo, whose clocks no longer change
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 1782864000}, "zone": "Asia/Tokyo"}
      """
    Then the output is "result":
      """
      "2026-07-01T09:00:00+09:00"
      """

  Scenario: The summer of 1980 in New York
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 331257600}, "zone": "America/New_York"}
      """
    Then the output is "result":
      """
      "1980-06-30T20:00:00-04:00"
      """

  Scenario: A zone in lowercase
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 0}, "zone": "asia/tokyo"}
      """
    Then the output is "result":
      """
      "1970-01-01T09:00:00+09:00"
      """

  Scenario: New York after its clocks go back on the first day of a month
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 1793577600}, "zone": "America/New_York"}
      """
    Then the output is "result":
      """
      "2026-11-01T19:00:00-05:00"
      """

  Scenario: New York before its clocks go back, when the month before ends on a Sunday
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 1825070400}, "zone": "America/New_York"}
      """
    Then the output is "result":
      """
      "2027-11-01T08:00:00-04:00"
      """

  Scenario: Cairo on the day before its clocks go forward on the last Friday of a month
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 1809000000}, "zone": "Africa/Cairo"}
      """
    Then the output is "result":
      """
      "2027-04-29T14:00:00+02:00"
      """

  Scenario: New York in the last days of its rules before 2007
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 1162382400}, "zone": "America/New_York"}
      """
    Then the output is "result":
      """
      "2006-11-01T07:00:00-05:00"
      """

  Scenario: The last instant of year 9999
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 253402300799.999999999}, "zone": "+00:00"}
      """
    Then the output is "result":
      """
      "9999-12-31T23:59:59.999999999Z"
      """
