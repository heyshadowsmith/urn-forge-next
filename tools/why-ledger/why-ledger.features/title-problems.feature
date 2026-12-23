Feature: title-problems
  A why-title-from-human problem when the title is not the text of an option that the human picked. White space counts as one space, and typed text never counts
  Keeps the title of a pull request in the words that the human picked

  Scenario: A title that the human picked has no problem
    When I run "urn:urn-smith-tools:why-ledger:operation:title-problems" with:
      """
      title: "fix: keep checks green"
      answers:
        - kind: "option"
          text: "fix: keep  checks green"
        - kind: "typed"
          text: "fix: typed title"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: White space in a title counts as one space
    When I run "urn:urn-smith-tools:why-ledger:operation:title-problems" with:
      """
      title: " fix:  keep checks green "
      answers:
        - kind: "option"
          text: "fix: keep  checks green"
        - kind: "typed"
          text: "fix: typed title"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A title that the human did not pick is a problem
    When I run "urn:urn-smith-tools:why-ledger:operation:title-problems" with:
      """
      title: "fix: keep checks"
      answers:
        - kind: "option"
          text: "fix: keep  checks green"
        - kind: "typed"
          text: "fix: typed title"
      """
    Then the output is "result":
      """
      - rule: "why-title-from-human"
        message: "the pull request title \"fix: keep checks\" is not the text of an option that the human picked"
      """

  Scenario: A title that the human typed is a problem
    When I run "urn:urn-smith-tools:why-ledger:operation:title-problems" with:
      """
      title: "fix: typed title"
      answers:
        - kind: "option"
          text: "fix: keep  checks green"
        - kind: "typed"
          text: "fix: typed title"
      """
    Then the output is "result":
      """
      - rule: "why-title-from-human"
        message: "the pull request title \"fix: typed title\" is not the text of an option that the human picked"
      """
