Feature: untraced-paths
  The code paths that do not end with .ts, in their order
  Finds the files that a test can read in a way that no import shows

  Scenario: A file that is not TypeScript is untraced
    When I run "urn:urn-smith-tools:pr-prep:operation:untraced-paths" with:
      """
      paths: ["tools/a.ts", "risk-map.yml", "package.json"]
      """
    Then the output is "result":
      """
      ["risk-map.yml", "package.json"]
      """

  Scenario: Markdown is not untraced, because no test needs to run for it
    When I run "urn:urn-smith-tools:pr-prep:operation:untraced-paths" with:
      """
      paths: ["README.md"]
      """
    Then the output is "result":
      """
      []
      """
