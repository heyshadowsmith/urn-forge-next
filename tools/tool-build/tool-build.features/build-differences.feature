Feature: build-differences
  Each file of a tool folder that differs from what URN Smith writes, in order.

  Scenario: Nothing to compare
    When I run "urn:urn-smith-tools:tool-build:operation:build-differences" with:
      """
      folder: "/t/a"
      written: []
      files: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Each written file is the same
    When I run "urn:urn-smith-tools:tool-build:operation:build-differences" with:
      """
      folder: "/t/a"
      written: [{"file": "a.generated.ts", "present": true, "same": true}, {"file": "runtime.ts", "present": true, "same": true}]
      files: ["a.contract.yaml", "a.generated.ts", "runtime.ts"]
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A written file is missing
    When I run "urn:urn-smith-tools:tool-build:operation:build-differences" with:
      """
      folder: "/t/a"
      written: [{"file": "runtime.ts", "present": false, "same": false}]
      files: ["a.contract.yaml"]
      """
    Then the output is "result":
      """
      ["/t/a/runtime.ts is missing"]
      """

  Scenario: A missing file is missing even when its facts say same
    When I run "urn:urn-smith-tools:tool-build:operation:build-differences" with:
      """
      folder: "/t/a"
      written: [{"file": "runtime.ts", "present": false, "same": true}]
      files: []
      """
    Then the output is "result":
      """
      ["/t/a/runtime.ts is missing"]
      """

  Scenario: A written file differs
    When I run "urn:urn-smith-tools:tool-build:operation:build-differences" with:
      """
      folder: "/t/a"
      written: [{"file": "a.generated.ts", "present": true, "same": false}]
      files: ["a.generated.ts"]
      """
    Then the output is "result":
      """
      ["/t/a/a.generated.ts differs from what URN Smith writes"]
      """

  Scenario: A generated file that URN Smith no longer writes
    When I run "urn:urn-smith-tools:tool-build:operation:build-differences" with:
      """
      folder: "/t/a"
      written: [{"file": "a.generated.ts", "present": true, "same": true}]
      files: ["a.generated.ts", "old.generated.ts"]
      """
    Then the output is "result":
      """
      ["/t/a/old.generated.ts is not written by URN Smith"]
      """

  Scenario: A hand file that URN Smith does not write is fine
    When I run "urn:urn-smith-tools:tool-build:operation:build-differences" with:
      """
      folder: "/t/a"
      written: [{"file": "a.generated.ts", "present": true, "same": true}]
      files: ["a.generated.ts", "cli.ts", "a.generated.ts.bak", "README.md"]
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Problems come back in the order of their files
    When I run "urn:urn-smith-tools:tool-build:operation:build-differences" with:
      """
      folder: "/t/a"
      written: [{"file": "runtime.ts", "present": false, "same": false}, {"file": "b.generated.ts", "present": true, "same": false}]
      files: ["b.generated.ts", "a.generated.ts"]
      """
    Then the output is "result":
      """
      ["/t/a/a.generated.ts is not written by URN Smith", "/t/a/b.generated.ts differs from what URN Smith writes", "/t/a/runtime.ts is missing"]
      """

  Scenario: Missing files come back in order
    When I run "urn:urn-smith-tools:tool-build:operation:build-differences" with:
      """
      folder: "/t/a"
      written: [{"file": "z.ts", "present": false, "same": false}, {"file": "m.ts", "present": false, "same": false}]
      files: []
      """
    Then the output is "result":
      """
      ["/t/a/m.ts is missing", "/t/a/z.ts is missing"]
      """
