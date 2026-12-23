Feature: reason-problems
  A why-reason-from-human problem for each line of the sections Options considered and Consequences that is not the text of an option that the human picked. In Options considered, the reason is the text after the name of the option. A period at the end makes no difference. White space counts as one space, and typed text never counts
  Keeps the reasons of a decision record in the words that the human picked

  Scenario: A picked reason has no problem in both sections
    When I run "urn:urn-smith-tools:why-ledger:operation:reason-problems" with:
      """
      path: "r.md"
      lines:
        - section: "Options considered"
          text: "- Retry all: Checks stay green."
        - section: "Consequences"
          text: "No  duplicates."
      answers:
        - kind: "option"
          text: "Checks stay green."
        - kind: "option"
          text: "No  duplicates."
        - kind: "typed"
          text: "My own words."
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A reason that the human did not pick is a problem in both sections
    When I run "urn:urn-smith-tools:why-ledger:operation:reason-problems" with:
      """
      path: "r.md"
      lines:
        - section: "Options considered"
          text: "- Retry all: Made  up."
        - section: "Consequences"
          text: "Also made  up."
      answers:
        - kind: "option"
          text: "Checks stay green."
        - kind: "option"
          text: "No  duplicates."
        - kind: "typed"
          text: "My own words."
      """
    Then the output is "result":
      """
      - rule: "why-reason-from-human"
        message: "r.md: \"Made up.\" is not the text of an option that the human picked"
      - rule: "why-reason-from-human"
        message: "r.md: \"Also made up.\" is not the text of an option that the human picked"
      """

  Scenario: Text that the human typed does not count as a reason
    When I run "urn:urn-smith-tools:why-ledger:operation:reason-problems" with:
      """
      path: "r.md"
      lines:
        - section: "Consequences"
          text: "My own words."
      answers:
        - kind: "option"
          text: "Checks stay green."
        - kind: "option"
          text: "No  duplicates."
        - kind: "typed"
          text: "My own words."
      """
    Then the output is "result":
      """
      - rule: "why-reason-from-human"
        message: "r.md: \"My own words.\" is not the text of an option that the human picked"
      """

  Scenario: Other sections and empty lines need no answer
    When I run "urn:urn-smith-tools:why-ledger:operation:reason-problems" with:
      """
      path: "r.md"
      lines:
        - section: ""
          text: "# Title"
        - section: "Decision"
          text: "We do this."
        - section: "Consequences"
          text: "  "
      answers:
        - kind: "option"
          text: "Checks stay green."
        - kind: "option"
          text: "No  duplicates."
        - kind: "typed"
          text: "My own words."
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A period at the end makes no difference
    When I run "urn:urn-smith-tools:why-ledger:operation:reason-problems" with:
      """
      path: "r.md"
      lines:
        - section: "Consequences"
          text: "Checks stay green"
        - section: "Consequences"
          text: "Fast."
      answers:
        - kind: "option"
          text: "Checks stay green."
        - kind: "option"
          text: "Fast"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A period inside a reason makes a difference
    When I run "urn:urn-smith-tools:why-ledger:operation:reason-problems" with:
      """
      path: "r.md"
      lines:
        - section: "Consequences"
          text: "Fast. Safe."
      answers:
        - kind: "option"
          text: "Fast Safe."
      """
    Then the output is "result":
      """
      - rule: "why-reason-from-human"
        message: "r.md: \"Fast. Safe.\" is not the text of an option that the human picked"
      """

  Scenario: An option with no name is checked as a whole
    When I run "urn:urn-smith-tools:why-ledger:operation:reason-problems" with:
      """
      path: "r.md"
      lines:
        - section: "Options considered"
          text: "  - Checks stay green."
        - section: "Options considered"
          text: "Checks stay green."
        - section: "Options considered"
          text: "- Made up."
      answers:
        - kind: "option"
          text: "Checks stay green."
        - kind: "option"
          text: "No  duplicates."
        - kind: "typed"
          text: "My own words."
      """
    Then the output is "result":
      """
      - rule: "why-reason-from-human"
        message: "r.md: \"Made up.\" is not the text of an option that the human picked"
      """

  Scenario: Only the first colon of an option ends its name
    When I run "urn:urn-smith-tools:why-ledger:operation:reason-problems" with:
      """
      path: "r.md"
      lines:
        - section: "Options considered"
          text: "- Retry: one: two"
      answers:
        - kind: "option"
          text: "one: two"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: The section Consequences keeps the text before a colon
    When I run "urn:urn-smith-tools:why-ledger:operation:reason-problems" with:
      """
      path: "r.md"
      lines:
        - section: "Consequences"
          text: "- Retry: Checks stay green."
      answers:
        - kind: "option"
          text: "Checks stay green."
        - kind: "option"
          text: "No  duplicates."
        - kind: "typed"
          text: "My own words."
      """
    Then the output is "result":
      """
      - rule: "why-reason-from-human"
        message: "r.md: \"- Retry: Checks stay green.\" is not the text of an option that the human picked"
      """
