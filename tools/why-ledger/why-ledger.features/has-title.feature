Feature: has-title
  True when the command holds a -f title= field or a --title flag with a value
  Finds each command that opens a pull request with a title

  Scenario: A title field
    When I run "urn:urn-smith-tools:why-ledger:operation:has-title" with:
      """
      command: "gh api -X POST repos/o/r/pulls -f title=\"fix: keep it\" -f head=b"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A --title flag
    When I run "urn:urn-smith-tools:why-ledger:operation:has-title" with:
      """
      command: "gh pr create --title fix --fill"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An empty title field
    When I run "urn:urn-smith-tools:why-ledger:operation:has-title" with:
      """
      command: "gh api repos/o/r/pulls -f title=\"\" -f head=b"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A body file
    When I run "urn:urn-smith-tools:why-ledger:operation:has-title" with:
      """
      command: "gh api repos/o/r/pulls --input body.json"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A --title flag with no value
    When I run "urn:urn-smith-tools:why-ledger:operation:has-title" with:
      """
      command: "gh pr create --title"
      """
    Then the output is "result":
      """
      false
      """
