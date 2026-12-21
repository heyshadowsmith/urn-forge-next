Feature: test-scope
  None when the change holds no code path, whole when it holds an untraced or an unreached path, and otherwise picked
  Runs the whole suite when the tests that a change can break are not certain

  Scenario: A change to docs alone runs no test
    When I run "urn:urn-smith-tools:pr-prep:operation:test-scope" with:
      """
      paths: ["knowledge/risk-scan.md", "LICENSE"]
      tests: [{"path": "tools/a/sum.test.ts", "lists-files": false, "reaches": ["tools/a/sum.ts", "tools/a/math.ts"]}, {"path": "tools/b/word.test.ts", "lists-files": false, "reaches": ["tools/b/word.ts"]}, {"path": "tools/d/files.test.ts", "lists-files": true, "reaches": []}]
      """
    Then the output is "result":
      """
      "none"
      """

  Scenario: A change to a file that is not TypeScript runs the whole suite
    When I run "urn:urn-smith-tools:pr-prep:operation:test-scope" with:
      """
      paths: ["risk-map.yml", "tools/a/math.ts"]
      tests: [{"path": "tools/a/sum.test.ts", "lists-files": false, "reaches": ["tools/a/sum.ts", "tools/a/math.ts"]}, {"path": "tools/b/word.test.ts", "lists-files": false, "reaches": ["tools/b/word.ts"]}, {"path": "tools/d/files.test.ts", "lists-files": true, "reaches": []}]
      """
    Then the output is "result":
      """
      "whole"
      """

  Scenario: A change to a file that no test reaches runs the whole suite
    When I run "urn:urn-smith-tools:pr-prep:operation:test-scope" with:
      """
      paths: ["tools/e/lonely.ts"]
      tests: [{"path": "tools/a/sum.test.ts", "lists-files": false, "reaches": ["tools/a/sum.ts", "tools/a/math.ts"]}, {"path": "tools/b/word.test.ts", "lists-files": false, "reaches": ["tools/b/word.ts"]}, {"path": "tools/d/files.test.ts", "lists-files": true, "reaches": []}]
      """
    Then the output is "result":
      """
      "whole"
      """

  Scenario: A change to a file that a test reaches runs the picked tests
    When I run "urn:urn-smith-tools:pr-prep:operation:test-scope" with:
      """
      paths: ["tools/a/math.ts", "README.md"]
      tests: [{"path": "tools/a/sum.test.ts", "lists-files": false, "reaches": ["tools/a/sum.ts", "tools/a/math.ts"]}, {"path": "tools/b/word.test.ts", "lists-files": false, "reaches": ["tools/b/word.ts"]}, {"path": "tools/d/files.test.ts", "lists-files": true, "reaches": []}]
      """
    Then the output is "result":
      """
      "picked"
      """
