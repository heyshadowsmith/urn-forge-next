Feature: resolve-time
  The timestamp of a calendar date and clock time in the zone, also of a time that a clock change skips or repeats.

  Scenario: The earlier instant of a time that the clocks skip
    When I run "urn:urn-smith:core:operation:resolve-time" with:
      """
      {"parts": {"year": 2027, "month": 3, "day": 28, "hour": 2, "minute": 30, "second": 0.5, "weekday": 7, "day-of-year": 87}, "zone": "Europe/Prague", "disambiguation": "earlier"}
      """
    Then the output is "result":
      """
      {"at": {"seconds": 1806193800.5}, "status": "skipped"}
      """

  Scenario: The later instant of a time that the clocks skip
    When I run "urn:urn-smith:core:operation:resolve-time" with:
      """
      {"parts": {"year": 2027, "month": 3, "day": 28, "hour": 2, "minute": 30, "second": 0.5, "weekday": 7, "day-of-year": 87}, "zone": "Europe/Prague", "disambiguation": "later"}
      """
    Then the output is "result":
      """
      {"at": {"seconds": 1806197400.5}, "status": "skipped"}
      """

  Scenario: The compatible instant of a time that the clocks skip is the later one
    When I run "urn:urn-smith:core:operation:resolve-time" with:
      """
      {"parts": {"year": 2027, "month": 3, "day": 28, "hour": 2, "minute": 30, "second": 0.5, "weekday": 7, "day-of-year": 87}, "zone": "Europe/Prague", "disambiguation": "compatible"}
      """
    Then the output is "result":
      """
      {"at": {"seconds": 1806197400.5}, "status": "skipped"}
      """

  Scenario: A time that the clocks skip is rejected
    When I run "urn:urn-smith:core:operation:resolve-time" with:
      """
      {"parts": {"year": 2027, "month": 3, "day": 28, "hour": 2, "minute": 30, "second": 0.5, "weekday": 7, "day-of-year": 87}, "zone": "Europe/Prague", "disambiguation": "reject"}
      """
    Then the run fails

  Scenario: The first instant that the clocks skip
    When I run "urn:urn-smith:core:operation:resolve-time" with:
      """
      {"parts": {"year": 2027, "month": 3, "day": 28, "hour": 2, "minute": 0, "second": 0, "weekday": 7, "day-of-year": 87}, "zone": "Europe/Prague", "disambiguation": "earlier"}
      """
    Then the output is "result":
      """
      {"at": {"seconds": 1806192000}, "status": "skipped"}
      """

  Scenario: The earlier instant of a time that occurs two times
    When I run "urn:urn-smith:core:operation:resolve-time" with:
      """
      {"parts": {"year": 2027, "month": 10, "day": 31, "hour": 2, "minute": 30, "second": 0, "weekday": 7, "day-of-year": 304}, "zone": "Europe/Prague", "disambiguation": "earlier"}
      """
    Then the output is "result":
      """
      {"at": {"seconds": 1824942600}, "status": "repeated"}
      """

  Scenario: The later instant of a time that occurs two times
    When I run "urn:urn-smith:core:operation:resolve-time" with:
      """
      {"parts": {"year": 2027, "month": 10, "day": 31, "hour": 2, "minute": 30, "second": 0, "weekday": 7, "day-of-year": 304}, "zone": "Europe/Prague", "disambiguation": "later"}
      """
    Then the output is "result":
      """
      {"at": {"seconds": 1824946200}, "status": "repeated"}
      """

  Scenario: The compatible instant of a time that occurs two times is the earlier one
    When I run "urn:urn-smith:core:operation:resolve-time" with:
      """
      {"parts": {"year": 2027, "month": 10, "day": 31, "hour": 2, "minute": 30, "second": 0, "weekday": 7, "day-of-year": 304}, "zone": "Europe/Prague", "disambiguation": "compatible"}
      """
    Then the output is "result":
      """
      {"at": {"seconds": 1824942600}, "status": "repeated"}
      """

  Scenario: A time that occurs two times is rejected
    When I run "urn:urn-smith:core:operation:resolve-time" with:
      """
      {"parts": {"year": 2027, "month": 10, "day": 31, "hour": 2, "minute": 30, "second": 0, "weekday": 7, "day-of-year": 304}, "zone": "Europe/Prague", "disambiguation": "reject"}
      """
    Then the run fails

  Scenario: A normal time is not rejected
    When I run "urn:urn-smith:core:operation:resolve-time" with:
      """
      {"parts": {"year": 2027, "month": 3, "day": 28, "hour": 3, "minute": 0, "second": 0, "weekday": 7, "day-of-year": 87}, "zone": "Europe/Prague", "disambiguation": "reject"}
      """
    Then the output is "result":
      """
      {"at": {"seconds": 1806195600}, "status": "normal"}
      """

  Scenario: The earlier instant of a time in the day that Samoa skipped
    When I run "urn:urn-smith:core:operation:resolve-time" with:
      """
      {"parts": {"year": 2011, "month": 12, "day": 30, "hour": 12, "minute": 0, "second": 0, "weekday": 5, "day-of-year": 364}, "zone": "Pacific/Apia", "disambiguation": "earlier"}
      """
    Then the output is "result":
      """
      {"at": {"seconds": 1325196000}, "status": "skipped"}
      """

  Scenario: The later instant of a time in the day that Samoa skipped
    When I run "urn:urn-smith:core:operation:resolve-time" with:
      """
      {"parts": {"year": 2011, "month": 12, "day": 30, "hour": 12, "minute": 0, "second": 0, "weekday": 5, "day-of-year": 364}, "zone": "Pacific/Apia", "disambiguation": "later"}
      """
    Then the output is "result":
      """
      {"at": {"seconds": 1325282400}, "status": "skipped"}
      """

  Scenario: A day that does not exist
    When I run "urn:urn-smith:core:operation:resolve-time" with:
      """
      {"parts": {"year": 2027, "month": 2, "day": 29, "hour": 3, "minute": 0, "second": 0, "weekday": 1, "day-of-year": 60}, "zone": "Europe/Prague", "disambiguation": "later"}
      """
    Then the run fails

  Scenario: A zone that does not exist
    When I run "urn:urn-smith:core:operation:resolve-time" with:
      """
      {"parts": {"year": 2027, "month": 10, "day": 31, "hour": 2, "minute": 30, "second": 0, "weekday": 7, "day-of-year": 304}, "zone": "Mars/Base", "disambiguation": "later"}
      """
    Then the run fails
