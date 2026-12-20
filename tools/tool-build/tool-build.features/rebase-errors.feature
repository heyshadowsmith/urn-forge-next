Feature: rebase-errors
  The type errors, with each path in the scratch copy moved to the tool folder.

  Scenario: No errors
    When I run "urn:urn-smith-tools:tool-build:operation:rebase-errors" with:
      """
      folder: "/t/a"
      copy: "/s/build-1"
      errors: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An error in the copy points at the tool folder
    When I run "urn:urn-smith-tools:tool-build:operation:rebase-errors" with:
      """
      folder: "/t/a"
      copy: "/s/build-1"
      errors: ["/s/build-1/a.generated.ts(1,14): bad"]
      """
    Then the output is "result":
      """
      ["/t/a/a.generated.ts(1,14): bad"]
      """

  Scenario: An error elsewhere stays
    When I run "urn:urn-smith-tools:tool-build:operation:rebase-errors" with:
      """
      folder: "/t/a"
      copy: "/s/build-1"
      errors: ["/r/node_modules/x.d.ts(2,3): bad", "no file here"]
      """
    Then the output is "result":
      """
      ["/r/node_modules/x.d.ts(2,3): bad", "no file here"]
      """

  Scenario: A path that only starts with the copy name stays
    When I run "urn:urn-smith-tools:tool-build:operation:rebase-errors" with:
      """
      folder: "/t/a"
      copy: "/s/build-1"
      errors: ["/s/build-10/a.ts(1,1): bad", "/s/build-1"]
      """
    Then the output is "result":
      """
      ["/s/build-10/a.ts(1,1): bad", "/s/build-1"]
      """

  Scenario: Each error moves on its own
    When I run "urn:urn-smith-tools:tool-build:operation:rebase-errors" with:
      """
      folder: "/t/a"
      copy: "/s/build-1"
      errors: ["/s/build-1/a.ts(1,1): one", "x", "/s/build-1/b/c.ts(2,2): two"]
      """
    Then the output is "result":
      """
      ["/t/a/a.ts(1,1): one", "x", "/t/a/b/c.ts(2,2): two"]
      """
