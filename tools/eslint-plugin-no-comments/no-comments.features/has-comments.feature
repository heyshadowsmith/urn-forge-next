Feature: has-comments
  True when the file has at least one comment in the language of its name
  Tells a file that the linter flags from a clean one

  Scenario: A YAML file with a comment
    When I run "urn:urn-smith-tools:no-comments:operation:has-comments" with:
      """
      file-name: "ci.yml"
      source: "# One.\n"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A YAML file with none
    When I run "urn:urn-smith-tools:no-comments:operation:has-comments" with:
      """
      file-name: "ci.yml"
      source: "a: 1\n"
      """
    Then the output is "result":
      """
      false
      """
