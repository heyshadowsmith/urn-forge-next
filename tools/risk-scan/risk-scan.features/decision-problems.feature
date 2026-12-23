Feature: decision-problems
  A problem for each Decision trailer with a four-digit number that no record has, or one problem when docs-map.yml names no folder of records
  Keeps each Decision trailer pointed at a record that a reader can open

  Scenario: A record that exists
    When I run "urn:urn-smith-tools:risk-scan:operation:decision-problems" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify\nDecision: 0002"
      folder: "knowledge/decisions"
      records:
        - "0001"
        - "0002"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A record that does not exist
    When I run "urn:urn-smith-tools:risk-scan:operation:decision-problems" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify\nDecision: 0003"
      folder: "knowledge/decisions"
      records:
        - "0001"
        - "0002"
      """
    Then the output is "result":
      """
      - rule: "trailer-decision-exists"
        message: "Decision: 0003 names no record in knowledge/decisions"
      """

  Scenario: Each number that names no record, in order
    When I run "urn:urn-smith-tools:risk-scan:operation:decision-problems" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify\nDecision: 0009\nDecision: 0001\nDecision: 0008"
      folder: "knowledge/decisions"
      records:
        - "0001"
      """
    Then the output is "result":
      """
      - rule: "trailer-decision-exists"
        message: "Decision: 0009 names no record in knowledge/decisions"
      - rule: "trailer-decision-exists"
        message: "Decision: 0008 names no record in knowledge/decisions"
      """

  Scenario: A number in the wrong form is left to another check
    When I run "urn:urn-smith-tools:risk-scan:operation:decision-problems" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify\nDecision: 12\nDecision: 00012"
      folder: "knowledge/decisions"
      records: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: No Decision trailer and no docs map
    When I run "urn:urn-smith-tools:risk-scan:operation:decision-problems" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify"
      records: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Two Decision trailers and no docs map
    When I run "urn:urn-smith-tools:risk-scan:operation:decision-problems" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify\nDecision: 0001\nDecision: 0002"
      records: []
      """
    Then the output is "result":
      """
      - rule: "trailer-decision-exists"
        message: "Decision: needs docs-map.yml to find the decision records"
      """

  Scenario: One Decision trailer and no docs map
    When I run "urn:urn-smith-tools:risk-scan:operation:decision-problems" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify\nDecision: 0001"
      records: []
      """
    Then the output is "result":
      """
      - rule: "trailer-decision-exists"
        message: "Decision: needs docs-map.yml to find the decision records"
      """
