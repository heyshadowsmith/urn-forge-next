Feature: load-check
  True when the read of the path gave no error.

  Scenario: A path that the command could not read breaks load
    When I run "urn:urn-smith:contract-checking:operation:load-check" with:
      """
      path: nope.contract.yaml
      error: "ENOENT: no such file or directory, stat 'nope.contract.yaml'"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A path that the command read keeps load
    When I run "urn:urn-smith:contract-checking:operation:load-check" with:
      """
      path: billing.contract.yaml
      error: ""
      """
    Then the output is "result":
      """
      true
      """
