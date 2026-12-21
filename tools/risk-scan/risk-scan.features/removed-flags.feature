Feature: removed-flags
  The flags of the base that the head does not have, sorted
  Finds the flags that a change removes

  Scenario: Removed flags, sorted
    When I run "urn:urn-smith-tools:risk-scan:operation:removed-flags" with:
      """
      base:
        - key: "z"
          on: true
        - key: "a"
          on: false
        - key: "k"
          on: false
      head:
        - key: "k"
          on: true
      """
    Then the output is "result":
      """
      - "a"
      - "z"
      """

  Scenario: No flag removed
    When I run "urn:urn-smith-tools:risk-scan:operation:removed-flags" with:
      """
      base:
        - key: "a"
          on: false
      head:
        - key: "a"
          on: true
        - key: "b"
          on: false
      """
    Then the output is "result":
      """
      []
      """
