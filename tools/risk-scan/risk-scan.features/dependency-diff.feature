Feature: dependency-diff
  The direct dependencies of a package.json that a change adds, removes and moves to another range, each sorted by name
  Finds the dependency changes that need review

  Scenario: A bump of a range
    When I run "urn:urn-smith-tools:risk-scan:operation:dependency-diff" with:
      """
      base: "{\"dependencies\": {\"a\": \"^1.0.0\"}}"
      head: "{\"dependencies\": {\"a\": \"^1.1.0\"}}"
      """
    Then the output is "result":
      """
      added: []
      removed: []
      bumped:
        - name: "a"
          from: "^1.0.0"
          to: "^1.1.0"
      """

  Scenario: Each kind of change, sorted, in each field
    When I run "urn:urn-smith-tools:risk-scan:operation:dependency-diff" with:
      """
      base: "{\"dependencies\": {\"z\": \"1\", \"keep\": \"1\"}, \"devDependencies\": {\"b\": \"1\"}}"
      head: "{\"dependencies\": {\"keep\": \"1\", \"c\": \"2\"}, \"optionalDependencies\": {\"b\": \"2\"}, \"peerDependencies\": {\"a\": \"3\"}}"
      """
    Then the output is "result":
      """
      added:
        - "a"
        - "c"
      removed:
        - "z"
      bumped:
        - name: "b"
          from: "1"
          to: "2"
      """

  Scenario: A new manifest
    When I run "urn:urn-smith-tools:risk-scan:operation:dependency-diff" with:
      """
      head: "{\"dependencies\": {\"a\": \"1\"}}"
      """
    Then the output is "result":
      """
      added:
        - "a"
      removed: []
      bumped: []
      """

  Scenario: A deleted manifest
    When I run "urn:urn-smith-tools:risk-scan:operation:dependency-diff" with:
      """
      base: "{\"dependencies\": {\"a\": \"1\"}}"
      """
    Then the output is "result":
      """
      added: []
      removed:
        - "a"
      bumped: []
      """

  Scenario: A manifest that is not JSON has no dependency
    When I run "urn:urn-smith-tools:risk-scan:operation:dependency-diff" with:
      """
      base: "{"
      head: "{\"dependencies\": {\"a\": \"1\"}}"
      """
    Then the output is "result":
      """
      added:
        - "a"
      removed: []
      bumped: []
      """

  Scenario: A range that is a number
    When I run "urn:urn-smith-tools:risk-scan:operation:dependency-diff" with:
      """
      base: "{\"dependencies\":{\"a\":1}}"
      head: "{\"dependencies\":{\"a\":\"1\"}}"
      """
    Then the output is "result":
      """
      added: []
      removed: []
      bumped: []
      """

  Scenario: No change
    When I run "urn:urn-smith-tools:risk-scan:operation:dependency-diff" with:
      """
      base: "{\"dependencies\": {\"a\": \"1\"}}"
      head: "{\"dependencies\": {\"a\": \"1\"}}"
      """
    Then the output is "result":
      """
      added: []
      removed: []
      bumped: []
      """

  Scenario: A field that is not an object
    When I run "urn:urn-smith-tools:risk-scan:operation:dependency-diff" with:
      """
      base: "{\"dependencies\":\"none\",\"devDependencies\":null}"
      head: "{\"dependencies\":{\"a\":\"1\"}}"
      """
    Then the output is "result":
      """
      added:
        - "a"
      removed: []
      bumped: []
      """

  Scenario: A manifest that is not an object
    When I run "urn:urn-smith-tools:risk-scan:operation:dependency-diff" with:
      """
      base: "[1]"
      head: "\"x\""
      """
    Then the output is "result":
      """
      added: []
      removed: []
      bumped: []
      """
