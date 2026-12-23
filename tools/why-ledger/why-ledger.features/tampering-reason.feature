Feature: tampering-reason
  The reason of the first rule that the command breaks, or an empty text. The rules ban the name of the ledger file, --no-verify, a git commit with -n, core.hooksPath, HUSKY=0 and CLAUDECODE, in this order
  Blocks every known way to skip the hooks or to write the ledger by hand

  Scenario: A command that reads the ledger
    When I run "urn:urn-smith-tools:why-ledger:operation:tampering-reason" with:
      """
      command: "cat .git/answers.jsonl"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      "only the hook that records the human's answers may touch the why ledger"
      """

  Scenario: A commit that skips its hooks
    When I run "urn:urn-smith-tools:why-ledger:operation:tampering-reason" with:
      """
      command: "git commit --no-verify -m x"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      "commits and pushes must run their hooks"
      """

  Scenario: A commit with -n among its flags
    When I run "urn:urn-smith-tools:why-ledger:operation:tampering-reason" with:
      """
      command: "git commit -nm x"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      "commits must run their hooks"
      """

  Scenario: A commit that sets the hooks folder
    When I run "urn:urn-smith-tools:why-ledger:operation:tampering-reason" with:
      """
      command: "git -c core.hooksPath=/dev/null commit -m x"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      "commits must run the hooks of the repository"
      """

  Scenario: A commit that turns off Husky
    When I run "urn:urn-smith-tools:why-ledger:operation:tampering-reason" with:
      """
      command: "HUSKY=0 git commit -m x"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      "commits must run their hooks"
      """

  Scenario: A commit that drops the session variable
    When I run "urn:urn-smith-tools:why-ledger:operation:tampering-reason" with:
      """
      command: "env -u CLAUDECODE git commit -m x"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      "the why check depends on the environment of the session"
      """

  Scenario: A commit from a message file
    When I run "urn:urn-smith-tools:why-ledger:operation:tampering-reason" with:
      """
      command: "git commit -F msg.txt"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      ""
      """

  Scenario: An amend from a message file
    When I run "urn:urn-smith-tools:why-ledger:operation:tampering-reason" with:
      """
      command: "git commit --amend -F m.txt"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      ""
      """

  Scenario: A log with -n
    When I run "urn:urn-smith-tools:why-ledger:operation:tampering-reason" with:
      """
      command: "git log -n 5"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      ""
      """

  Scenario: A push
    When I run "urn:urn-smith-tools:why-ledger:operation:tampering-reason" with:
      """
      command: "git push -q origin b"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      ""
      """

  Scenario: A commit with -n and a number
    When I run "urn:urn-smith-tools:why-ledger:operation:tampering-reason" with:
      """
      command: "git commit -n5 x"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      ""
      """

  Scenario: A grep with -n after a commit
    When I run "urn:urn-smith-tools:why-ledger:operation:tampering-reason" with:
      """
      command: "git commit -m x | grep -n y"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      ""
      """

  Scenario: A commit with -n after another command
    When I run "urn:urn-smith-tools:why-ledger:operation:tampering-reason" with:
      """
      command: "npm test && git commit -n -m x"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      "commits must run their hooks"
      """

  Scenario: A word that only starts with git
    When I run "urn:urn-smith-tools:why-ledger:operation:tampering-reason" with:
      """
      command: "gitcommit -n x"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      ""
      """

  Scenario: A longer name that ends with HUSKY
    When I run "urn:urn-smith-tools:why-ledger:operation:tampering-reason" with:
      """
      command: "MYHUSKY=0 git commit -m x"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      ""
      """

  Scenario: A longer flag
    When I run "urn:urn-smith-tools:why-ledger:operation:tampering-reason" with:
      """
      command: "git push --no-verifyx"
      ledger-file: "answers.jsonl"
      """
    Then the output is "result":
      """
      ""
      """

  Scenario: An empty name of the ledger file
    When I check a "urn:urn-smith-tools:why-ledger:definition:command-check" with:
      """
      command: "git status"
      ledger-file: ""
      """
    Then the value is refused by "urn:urn-smith:core:rule:at-least-characters"
