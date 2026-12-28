Feature: creates-pull-request
  True for a tool whose name ends with create_pull_request, for gh pr create, and for a gh api call to the pulls list of a repository, also with a shell variable for its owner and name, that is not a GET
  Catches every way an agent can create a pull request, and lets every read through

  Scenario: gh pr create
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "gh pr create --fill"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A gh api call to the pulls list
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "gh api repos/o/r/pulls -f title=x -f head=b -f base=main"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A POST with a body file
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "gh api -X POST repos/o/r/pulls --input body.json"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A gh api call after cd
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "cd a && gh api repos/o/r/pulls -F body=@b.md"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A quoted path
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "gh api \"repos/o/r/pulls\" -f head=b"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The create_pull_request tool
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "mcp__github__create_pull_request"
      command: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: git status
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "git status"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A read of one pull request
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "gh api repos/o/r/pulls/1"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A GET of the pulls list
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "gh api -X GET repos/o/r/pulls"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A GET with --method
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "gh api --method GET repos/o/r/pulls"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A read of the files of a pull request
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "gh api repos/o/r/pulls/1/files"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An echo of the words
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "echo gh pr created"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: gh pr list
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "gh pr list"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An echo of the path of the pulls list
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "echo repos/o/r/pulls"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A pulls list with one variable for the repository
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "gh api repos/$R/pulls -f title=x -f head=b"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A pulls list with a variable in braces and quotes
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "gh api \"repos/${R}/pulls\" -f title=x -f head=b"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A pulls list with quotes around only the variable
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "gh api repos/\"$R\"/pulls -f title=x -f head=b"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A read of one pull request with a variable
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "gh api repos/$R/pulls/1"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A GET of the pulls list with a variable
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "gh api -X GET repos/$R/pulls"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A read of a repository with the name pulls
    When I run "urn:urn-smith-tools:pr-prep:operation:creates-pull-request" with:
      """
      tool-name: "Bash"
      command: "gh api repos/o/pulls"
      """
    Then the output is "result":
      """
      false
      """
