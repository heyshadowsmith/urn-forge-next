Feature: has-description
  True when a call that creates a pull request also gives it a description
  Lets the gate refuse text that is not the pull request summary

  Scenario: A body field
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh api repos/o/r/pulls -f title=x -f body=Hi"
      body: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A body from a file
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh api repos/o/r/pulls -F body=@body.md"
      body: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A quoted body
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh api repos/o/r/pulls -f body=\"Hi there\""
      body: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A body that starts on a new line
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh api repos/o/r/pulls -f body=\"\nHi\""
      body: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A quoted body field
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh api repos/o/r/pulls -f \"body=Hi\""
      body: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A long field flag
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh api repos/o/r/pulls --raw-field body=Hi"
      body: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A request from a file, which can hold a description
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh api repos/o/r/pulls --input pull.json"
      body: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A body flag
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh pr create --title x --body \"Hi\""
      body: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A short body flag
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh pr create -t x -b Hi"
      body: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A body file flag
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh pr create -t x --body-file body.md"
      body: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A short body file flag
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh pr create -t x -F body.md"
      body: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A description from the commits
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh pr create --fill"
      body: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A description from a template
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh pr create --template a.md"
      body: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The body of a tool call
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: ""
      body: "Hi"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: No body
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh api repos/o/r/pulls -f title=x -f head=b -F base=main"
      body: ""
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An empty body field
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh api repos/o/r/pulls -f body= -f title=x"
      body: ""
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An empty body in quotes
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh api repos/o/r/pulls -f body=\"\" -f title=x"
      body: ""
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An empty body field in quotes
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh api repos/o/r/pulls -f \"body=\" -f title=x"
      body: ""
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An empty body flag
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh pr create --title x --body \"\""
      body: ""
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A title that names the body
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh api repos/o/r/pulls -f title=\"feat: keep the body empty\""
      body: ""
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A tool call with only space in its body
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: ""
      body: "  \n"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A short fill flag
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh pr create -t x -f"
      body: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A body joined to its short flag
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh pr create -t x -bHi"
      body: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A body file joined to its short flag
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh pr create -t x -Fbody.md"
      body: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A body field joined to its short flag
    When I run "urn:urn-smith-tools:pr-prep:operation:has-description" with:
      """
      command: "gh api repos/o/r/pulls -fbody=Hi"
      body: ""
      """
    Then the output is "result":
      """
      true
      """
