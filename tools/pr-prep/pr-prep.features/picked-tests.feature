Feature: picked-tests
  When the test scope is picked, the test files that list files, that changed or that reach a changed path, in their order, and otherwise no test files
  Runs each test that the change can break, and no other

  Scenario: A change picks each test that reaches it and each test that lists files
    When I run "urn:urn-smith-tools:pr-prep:operation:picked-tests" with:
      """
      paths: ["tools/a/math.ts"]
      tests: [{"path": "tools/a/sum.test.ts", "lists-files": false, "reaches": ["tools/a/sum.ts", "tools/a/math.ts"]}, {"path": "tools/b/word.test.ts", "lists-files": false, "reaches": ["tools/b/word.ts"]}, {"path": "tools/d/files.test.ts", "lists-files": true, "reaches": []}]
      """
    Then the output is "result":
      """
      [{"path": "tools/a/sum.test.ts", "lists-files": false, "reaches": ["tools/a/sum.ts", "tools/a/math.ts"]}, {"path": "tools/d/files.test.ts", "lists-files": true, "reaches": []}]
      """

  Scenario: A changed test picks itself
    When I run "urn:urn-smith-tools:pr-prep:operation:picked-tests" with:
      """
      paths: ["tools/b/word.test.ts"]
      tests: [{"path": "tools/a/sum.test.ts", "lists-files": false, "reaches": ["tools/a/sum.ts", "tools/a/math.ts"]}, {"path": "tools/b/word.test.ts", "lists-files": false, "reaches": ["tools/b/word.ts"]}, {"path": "tools/d/files.test.ts", "lists-files": true, "reaches": []}]
      """
    Then the output is "result":
      """
      [{"path": "tools/b/word.test.ts", "lists-files": false, "reaches": ["tools/b/word.ts"]}, {"path": "tools/d/files.test.ts", "lists-files": true, "reaches": []}]
      """

  Scenario: A change to docs alone picks no test
    When I run "urn:urn-smith-tools:pr-prep:operation:picked-tests" with:
      """
      paths: ["README.md"]
      tests: [{"path": "tools/a/sum.test.ts", "lists-files": false, "reaches": ["tools/a/sum.ts", "tools/a/math.ts"]}, {"path": "tools/b/word.test.ts", "lists-files": false, "reaches": ["tools/b/word.ts"]}, {"path": "tools/d/files.test.ts", "lists-files": true, "reaches": []}]
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A change that runs the whole suite picks no single test
    When I run "urn:urn-smith-tools:pr-prep:operation:picked-tests" with:
      """
      paths: ["tools/a/math.ts", "risk-map.yml"]
      tests: [{"path": "tools/a/sum.test.ts", "lists-files": false, "reaches": ["tools/a/sum.ts", "tools/a/math.ts"]}, {"path": "tools/b/word.test.ts", "lists-files": false, "reaches": ["tools/b/word.ts"]}, {"path": "tools/d/files.test.ts", "lists-files": true, "reaches": []}]
      """
    Then the output is "result":
      """
      []
      """
