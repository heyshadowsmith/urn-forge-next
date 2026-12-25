Feature: well-formed-waiver-check
  Checks the rule well-formed-waiver.

  Scenario: A waiver with each key has the correct form
    When I run "urn:urn-smith:scenario-checking:operation:well-formed-waiver-check" with:
      """
      value: |
        # reviewed

        - function: half
          from: "0"
          to: "1"
          occurrence: 1
          reason: The half is whole
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A file with no entry has the correct form
    When I run "urn:urn-smith:scenario-checking:operation:well-formed-waiver-check" with:
      """
      value: ''
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An entry with no reason does not have the correct form
    When I run "urn:urn-smith:scenario-checking:operation:well-formed-waiver-check" with:
      """
      value: |
        - function: half
          from: "0"
          to: "1"
          occurrence: 1
      """
    Then the output is "result":
      """
      false
      """
