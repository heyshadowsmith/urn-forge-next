Feature: flag-flips
  The flags that are off at the base and on at the head, sorted
  Finds the changes that turn a flag on for everyone

  Scenario: A flag that turns on
    When I run "urn:urn-smith-tools:risk-scan:operation:flag-flips" with:
      """
      base:
        - key: "a"
          on: false
        - key: "b"
          on: false
      head:
        - key: "a"
          on: true
        - key: "b"
          on: false
      """
    Then the output is "result":
      """
      - "a"
      """

  Scenario: Flags that turn on, sorted
    When I run "urn:urn-smith-tools:risk-scan:operation:flag-flips" with:
      """
      base:
        - key: "z"
          on: false
        - key: "a"
          on: false
      head:
        - key: "z"
          on: true
        - key: "a"
          on: true
      """
    Then the output is "result":
      """
      - "a"
      - "z"
      """

  Scenario: A new flag that is on is no flip
    When I run "urn:urn-smith-tools:risk-scan:operation:flag-flips" with:
      """
      base: []
      head:
        - key: "a"
          on: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A flag that stays on
    When I run "urn:urn-smith-tools:risk-scan:operation:flag-flips" with:
      """
      base:
        - key: "a"
          on: true
      head:
        - key: "a"
          on: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A new flag that is on, next to a flag that stays off
    When I run "urn:urn-smith-tools:risk-scan:operation:flag-flips" with:
      """
      base:
        - key: "x"
          on: false
      head:
        - key: "a"
          on: true
        - key: "x"
          on: false
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A flag that turns off
    When I run "urn:urn-smith-tools:risk-scan:operation:flag-flips" with:
      """
      base:
        - key: "a"
          on: true
      head:
        - key: "a"
          on: false
      """
    Then the output is "result":
      """
      []
      """
