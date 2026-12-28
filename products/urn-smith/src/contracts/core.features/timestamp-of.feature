Feature: timestamp-of
  The timestamp that an RFC 3339 date-time text names.

  Scenario: The start of 1970
    When I run "urn:urn-smith:core:operation:timestamp-of" with:
      """
      {"text": "1970-01-01T00:00:00Z"}
      """
    Then the output is "result":
      """
      {"seconds": 0}
      """

  Scenario: A leap day with a fraction and a positive offset
    When I run "urn:urn-smith:core:operation:timestamp-of" with:
      """
      {"text": "2024-02-29T12:30:15.5+01:00"}
      """
    Then the output is "result":
      """
      {"seconds": 1709206215.5}
      """

  Scenario: A date-time in lowercase in March
    When I run "urn:urn-smith:core:operation:timestamp-of" with:
      """
      {"text": "2000-03-01t00:00:00z"}
      """
    Then the output is "result":
      """
      {"seconds": 951868800}
      """

  Scenario: A negative offset of half an hour
    When I run "urn:urn-smith:core:operation:timestamp-of" with:
      """
      {"text": "1969-12-31T23:59:59-00:30"}
      """
    Then the output is "result":
      """
      {"seconds": 1799}
      """

  Scenario: A leap second
    When I run "urn:urn-smith:core:operation:timestamp-of" with:
      """
      {"text": "2016-12-31T23:59:60Z"}
      """
    Then the run fails

  Scenario: A day that does not exist
    When I run "urn:urn-smith:core:operation:timestamp-of" with:
      """
      {"text": "2023-02-29T00:00:00Z"}
      """
    Then the run fails

  Scenario: A text that is not a date-time
    When I run "urn:urn-smith:core:operation:timestamp-of" with:
      """
      {"text": "noon"}
      """
    Then the run fails

  Scenario: A date with a time that does not exist
    When I run "urn:urn-smith:core:operation:timestamp-of" with:
      """
      {"text": "2024-02-29T25:00:00Z"}
      """
    Then the run fails

  Scenario: A date in the year 0000
    When I run "urn:urn-smith:core:operation:timestamp-of" with:
      """
      {"text": "0000-12-31T23:59:59-01:00"}
      """
    Then the run fails with the reason "0000-12-31T23:59:59-01:00 is not an RFC 3339 date-time in the years 0001 to 9999"
