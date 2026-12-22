Feature: unreached-paths
  The code paths that end with .ts, are not test files and are not in the reaches of a test file, in their order
  Finds the files that no test imports or names, so that a change to one never skips the tests in silence

  Scenario: A TypeScript file that no test reaches is unreached
    When I run "urn:urn-smith-tools:pr-prep:operation:unreached-paths" with:
      """
      paths: ["tools/a/math.ts", "tools/e/lonely.ts"]
      tests: [{"path": "tools/a/sum.test.ts", "lists-files": false, "reaches": ["tools/a/sum.ts", "tools/a/math.ts"]}, {"path": "tools/b/word.test.ts", "lists-files": false, "reaches": ["tools/b/word.ts"]}, {"path": "tools/d/files.test.ts", "lists-files": true, "reaches": []}]
      """
    Then the output is "result":
      """
      ["tools/e/lonely.ts"]
      """

  Scenario: A changed test file is not unreached
    When I run "urn:urn-smith-tools:pr-prep:operation:unreached-paths" with:
      """
      paths: ["tools/z/new.test.ts"]
      tests: [{"path": "tools/a/sum.test.ts", "lists-files": false, "reaches": ["tools/a/sum.ts", "tools/a/math.ts"]}, {"path": "tools/b/word.test.ts", "lists-files": false, "reaches": ["tools/b/word.ts"]}, {"path": "tools/d/files.test.ts", "lists-files": true, "reaches": []}]
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A file that is not TypeScript is untraced and not unreached
    When I run "urn:urn-smith-tools:pr-prep:operation:unreached-paths" with:
      """
      paths: ["risk-map.yml", "README.md"]
      tests: [{"path": "tools/a/sum.test.ts", "lists-files": false, "reaches": ["tools/a/sum.ts", "tools/a/math.ts"]}, {"path": "tools/b/word.test.ts", "lists-files": false, "reaches": ["tools/b/word.ts"]}, {"path": "tools/d/files.test.ts", "lists-files": true, "reaches": []}]
      """
    Then the output is "result":
      """
      []
      """
