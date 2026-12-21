Feature: lint-body
  A problem when the body of a message is empty
  Makes each commit say why the change matters

  Scenario: No body
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-body" with:
      """
      raw: "fix: x\n\nEffect: modify"
      """
    Then the output is "result":
      """
      - rule: "body-required"
        message: "the body must say why the change matters"
      """

  Scenario: A body
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-body" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Only a header
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-body" with:
      """
      raw: "fix: x"
      """
    Then the output is "result":
      """
      - rule: "body-required"
        message: "the body must say why the change matters"
      """
