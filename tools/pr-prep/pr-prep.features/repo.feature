Feature: repo
  The owner and name from the repos/owner/name/pulls path of the command
  Finds the repository of the pull request without asking git

  Scenario: A pulls path
    When I run "urn:urn-smith-tools:pr-prep:operation:repo" with:
      """
      command: "gh api -X POST repos/o/r/pulls -f head=b"
      """
    Then the output is "named":
      """
      "o/r"
      """

  Scenario: A command with no pulls path
    When I run "urn:urn-smith-tools:pr-prep:operation:repo" with:
      """
      command: "gh pr create --fill"
      """
    Then the output is "unnamed"
