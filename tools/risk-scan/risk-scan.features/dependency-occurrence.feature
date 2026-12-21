Feature: dependency-occurrence
  5 for more than five changes, 4 for more than one, an added dependency or a major bump, 3 otherwise, and no score for none
  Scores how often a dependency change goes wrong

  Scenario: A minor bump
    When I run "urn:urn-smith-tools:risk-scan:operation:dependency-occurrence" with:
      """
      added: []
      removed: []
      bumped:
        - name: "a"
          major: false
      """
    Then the output is "result":
      """
      changed: true
      occurrence: 3
      """

  Scenario: A major bump
    When I run "urn:urn-smith-tools:risk-scan:operation:dependency-occurrence" with:
      """
      added: []
      removed: []
      bumped:
        - name: "a"
          major: true
      """
    Then the output is "result":
      """
      changed: true
      occurrence: 4
      """

  Scenario: An added dependency
    When I run "urn:urn-smith-tools:risk-scan:operation:dependency-occurrence" with:
      """
      added:
        - "b"
      removed: []
      bumped: []
      """
    Then the output is "result":
      """
      changed: true
      occurrence: 4
      """

  Scenario: A removed dependency
    When I run "urn:urn-smith-tools:risk-scan:operation:dependency-occurrence" with:
      """
      added: []
      removed:
        - "b"
      bumped: []
      """
    Then the output is "result":
      """
      changed: true
      occurrence: 3
      """

  Scenario: Two changes
    When I run "urn:urn-smith-tools:risk-scan:operation:dependency-occurrence" with:
      """
      added: []
      removed:
        - "a"
        - "b"
      bumped: []
      """
    Then the output is "result":
      """
      changed: true
      occurrence: 4
      """

  Scenario: Five changes
    When I run "urn:urn-smith-tools:risk-scan:operation:dependency-occurrence" with:
      """
      added: []
      removed:
        - "a"
        - "b"
        - "c"
        - "d"
        - "e"
      bumped: []
      """
    Then the output is "result":
      """
      changed: true
      occurrence: 4
      """

  Scenario: Six changes
    When I run "urn:urn-smith-tools:risk-scan:operation:dependency-occurrence" with:
      """
      added:
        - "a"
        - "b"
        - "c"
      removed:
        - "d"
        - "e"
      bumped:
        - name: "f"
          major: false
      """
    Then the output is "result":
      """
      changed: true
      occurrence: 5
      """

  Scenario: No change
    When I run "urn:urn-smith-tools:risk-scan:operation:dependency-occurrence" with:
      """
      added: []
      removed: []
      bumped: []
      """
    Then the output is "result":
      """
      changed: false
      occurrence: 0
      """
