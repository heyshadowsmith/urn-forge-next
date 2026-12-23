Feature: message-problems
  A why-from-human problem for each line of the body that is not the text of an option that the human picked, or for a body with no text. A line can also be Follows decision and the number of one of the decisions, with a period. A merge commit has none. White space counts as one space, and typed text never counts
  Keeps every reason of a commit in the words that the human picked

  Scenario: Each line of the body is a picked option
    When I run "urn:urn-smith-tools:why-ledger:operation:message-problems" with:
      """
      header: "fix: x"
      body: "Checks stay green.\nNo duplicates."
      decisions: []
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

  Scenario: White space counts as one space, and an empty line does not count
    When I run "urn:urn-smith-tools:why-ledger:operation:message-problems" with:
      """
      header: "fix: x"
      body: "  Checks   stay green. \n\n No duplicates."
      decisions: []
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

  Scenario: Each line that the human did not pick is a problem
    When I run "urn:urn-smith-tools:why-ledger:operation:message-problems" with:
      """
      header: "fix: x"
      body: "Checks  stay red.\nChecks stay green.\nMore."
      decisions: []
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
      - rule: "why-from-human"
        message: "\"Checks stay red.\" is not the text of an option that the human picked"
      - rule: "why-from-human"
        message: "\"More.\" is not the text of an option that the human picked"
      """

  Scenario: Text that the human typed does not count
    When I run "urn:urn-smith-tools:why-ledger:operation:message-problems" with:
      """
      header: "fix: x"
      body: "My own words."
      decisions: []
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
      - rule: "why-from-human"
        message: "\"My own words.\" is not the text of an option that the human picked"
      """

  Scenario: A body with no text is a problem
    When I run "urn:urn-smith-tools:why-ledger:operation:message-problems" with:
      """
      header: "fix: x"
      body: " \n "
      decisions: []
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
      - rule: "why-from-human"
        message: "the body must hold the human's answers: ask with AskUserQuestion"
      """

  Scenario: A line can follow a decision that a trailer names
    When I run "urn:urn-smith-tools:why-ledger:operation:message-problems" with:
      """
      header: "fix: x"
      body: "Follows decision 0014."
      decisions:
        - "0014"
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

  Scenario: A line that follows a different decision is a problem
    When I run "urn:urn-smith-tools:why-ledger:operation:message-problems" with:
      """
      header: "fix: x"
      body: "Follows decision 0015."
      decisions:
        - "0014"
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
      - rule: "why-from-human"
        message: "\"Follows decision 0015.\" is not the text of an option that the human picked"
      """

  Scenario: A merge commit needs no answers
    When I run "urn:urn-smith-tools:why-ledger:operation:message-problems" with:
      """
      header: "Merge branch main"
      body: ""
      decisions: []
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

  Scenario: A subject that only holds the word Merge is not a merge commit
    When I run "urn:urn-smith-tools:why-ledger:operation:message-problems" with:
      """
      header: "fix: Merge two lists"
      body: ""
      decisions: []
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
      - rule: "why-from-human"
        message: "the body must hold the human's answers: ask with AskUserQuestion"
      """
