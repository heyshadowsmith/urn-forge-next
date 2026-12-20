Feature: type-roots
  The path of each TypeScript file of a folder.

  Scenario: No files
    When I run "urn:urn-smith-tools:tool-build:operation:type-roots" with:
      """
      path: "/c"
      files: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Only TypeScript files, in their order
    When I run "urn:urn-smith-tools:tool-build:operation:type-roots" with:
      """
      path: "/c"
      files: ["b.generated.ts", "a.contract.yaml", "a.ts", "x.tsx", "y.ts.map", "README.md"]
      """
    Then the output is "result":
      """
      ["/c/b.generated.ts", "/c/a.ts"]
      """
