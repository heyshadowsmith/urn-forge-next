Feature: code-paths
  The paths that do not end with .md and are not a LICENSE file, in their order
  Leaves out the files that no test needs to run for

  Scenario: Markdown and license files are left out, and the rest keeps its order
    When I run "urn:urn-smith-tools:pr-prep:operation:code-paths" with:
      """
      paths: ["tools/b.ts", "README.md", "LICENSE", "products/urn-smith/LICENSE", "risk-map.yml"]
      """
    Then the output is "result":
      """
      ["tools/b.ts", "risk-map.yml"]
      """

  Scenario: A file that only ends with the word LICENSE stays
    When I run "urn:urn-smith-tools:pr-prep:operation:code-paths" with:
      """
      paths: ["tools/NOLICENSE", "md"]
      """
    Then the output is "result":
      """
      ["tools/NOLICENSE", "md"]
      """
