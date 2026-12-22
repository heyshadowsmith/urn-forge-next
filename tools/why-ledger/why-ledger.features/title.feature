Feature: title
  The title of the -f title= field or the --title flag, without its quotes and with each escaped double quote unescaped
  Lets the guard check the title of a pull request against the answers of the human

  Scenario: A title in double quotes
    When I run "urn:urn-smith-tools:why-ledger:operation:title" with:
      """
      command: "gh api -X POST repos/o/r/pulls -f title=\"fix: keep it\" -f head=b"
      """
    Then the output is "titled":
      """
      "fix: keep it"
      """

  Scenario: A title in single quotes
    When I run "urn:urn-smith-tools:why-ledger:operation:title" with:
      """
      command: "gh api repos/o/r/pulls -f title='docs: x y' -f head=b"
      """
    Then the output is "titled":
      """
      "docs: x y"
      """

  Scenario: A title with escaped quotes
    When I run "urn:urn-smith-tools:why-ledger:operation:title" with:
      """
      command: "gh api repos/o/r/pulls -f title=\"say \\\"hi\\\"\" -f head=b"
      """
    Then the output is "titled":
      """
      "say \"hi\""
      """

  Scenario: A --title flag
    When I run "urn:urn-smith-tools:why-ledger:operation:title" with:
      """
      command: "gh pr create --title fix --fill"
      """
    Then the output is "titled":
      """
      "fix"
      """

  Scenario: A command with no title
    When I run "urn:urn-smith-tools:why-ledger:operation:title" with:
      """
      command: "gh api repos/o/r/pulls -f head=b"
      """
    Then the output is "untitled"
