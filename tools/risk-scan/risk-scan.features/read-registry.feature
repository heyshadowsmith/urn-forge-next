Feature: read-registry
  Each flag of the registry, on when its value, or the default of an object value, is true, on or the text true
  Reads which flags are on by default

  Scenario: Defaults in objects
    When I run "urn:urn-smith-tools:risk-scan:operation:read-registry" with:
      """
      entries:
        - key: "a"
          json: "{\"default\":\"on\"}"
        - key: "b"
          json: "{\"default\":\"off\"}"
      """
    Then the output is "result":
      """
      - key: "a"
        on: true
      - key: "b"
        on: false
      """

  Scenario: Plain values
    When I run "urn:urn-smith-tools:risk-scan:operation:read-registry" with:
      """
      entries:
        - key: "a"
          json: "true"
        - key: "b"
          json: "\"on\""
        - key: "c"
          json: "\"true\""
        - key: "d"
          json: "false"
        - key: "e"
          json: "1"
        - key: "f"
          json: "null"
      """
    Then the output is "result":
      """
      - key: "a"
        on: true
      - key: "b"
        on: true
      - key: "c"
        on: true
      - key: "d"
        on: false
      - key: "e"
        on: false
      - key: "f"
        on: false
      """

  Scenario: An object with no default, and a default of true
    When I run "urn:urn-smith-tools:risk-scan:operation:read-registry" with:
      """
      entries:
        - key: "a"
          json: "{\"owner\":\"x\"}"
        - key: "b"
          json: "{\"default\":true}"
      """
    Then the output is "result":
      """
      - key: "a"
        on: false
      - key: "b"
        on: true
      """

  Scenario: A list value
    When I run "urn:urn-smith-tools:risk-scan:operation:read-registry" with:
      """
      entries:
        - key: "a"
          json: "[\"on\"]"
      """
    Then the output is "result":
      """
      - key: "a"
        on: false
      """

  Scenario: No entry
    When I run "urn:urn-smith-tools:risk-scan:operation:read-registry" with:
      """
      entries: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A null
    When I run "urn:urn-smith-tools:risk-scan:operation:read-registry" with:
      """
      entries:
        - key: "a"
          json: "null"
      """
    Then the output is "result":
      """
      - key: "a"
        on: false
      """
