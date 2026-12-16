Feature: has-repo
  True when the command holds a repos/owner/name/pulls path
  Tells a command that names its repository from one that does not

  Scenario: A pulls path
    When I run "urn:urn-smith-tools:pr-prep:operation:has-repo" with:
      """
      command: "gh api -X POST repos/o/r/pulls -f head=b"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: No pulls path
    When I run "urn:urn-smith-tools:pr-prep:operation:has-repo" with:
      """
      command: "gh pr create --fill"
      """
    Then the output is "result":
      """
      false
      """
