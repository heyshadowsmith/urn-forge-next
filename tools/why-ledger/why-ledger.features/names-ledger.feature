Feature: names-ledger
  True when the command holds the name of the ledger file anywhere
  Finds the name at once in a command of any length, because the guard reads each command before it runs

  Scenario: The name at the start
    When I run "urn:urn-smith-tools:why-ledger:operation:names-ledger" with:
      """
      command: "answers.jsonl"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The name in a path in the middle
    When I run "urn:urn-smith-tools:why-ledger:operation:names-ledger" with:
      """
      command: "cat .git/answers.jsonl | head"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The name inside a longer name
    When I run "urn:urn-smith-tools:why-ledger:operation:names-ledger" with:
      """
      command: "cat my-answers.jsonl.bak"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The name in text that a second line writes to a file
    When I run "urn:urn-smith-tools:why-ledger:operation:names-ledger" with:
      """
      command: "cat > a.md <<'E'\nsee answers.jsonl\nE"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Only a part of the name
    When I run "urn:urn-smith-tools:why-ledger:operation:names-ledger" with:
      """
      command: "cat answers.json"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The name in other letter case
    When I run "urn:urn-smith-tools:why-ledger:operation:names-ledger" with:
      """
      command: "cat ANSWERS.jsonl"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An empty command
    When I run "urn:urn-smith-tools:why-ledger:operation:names-ledger" with:
      """
      command: ""
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      false
      """
