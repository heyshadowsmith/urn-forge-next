Feature: build-failure
  The problems that the build printed, or what it printed to stderr when it printed none.

  Scenario: Problems without the wrote lines
    When I run "urn:urn-smith-tools:tool-build:operation:build-failure" with:
      """
      folder: "/t/a"
      stdout: "wrote /x/a.generated.ts\n/t/a/a.contract.yaml#/x: bad\n  fix: do this\n"
      stderr: ""
      """
    Then the output is "result":
      """
      ["/t/a/a.contract.yaml#/x: bad", "  fix: do this"]
      """

  Scenario: Only wrote lines give the stderr
    When I run "urn:urn-smith-tools:tool-build:operation:build-failure" with:
      """
      folder: "/t/a"
      stdout: "wrote /x/a.generated.ts\n"
      stderr: "it broke\n"
      """
    Then the output is "result":
      """
      ["/t/a: the build command failed: it broke"]
      """

  Scenario: No output gives the trimmed stderr
    When I run "urn:urn-smith-tools:tool-build:operation:build-failure" with:
      """
      folder: "/t/a"
      stdout: ""
      stderr: "  \n it broke \n"
      """
    Then the output is "result":
      """
      ["/t/a: the build command failed: it broke"]
      """

  Scenario: No output and no stderr
    When I run "urn:urn-smith-tools:tool-build:operation:build-failure" with:
      """
      folder: "/t/a"
      stdout: ""
      stderr: ""
      """
    Then the output is "result":
      """
      ["/t/a: the build command failed: "]
      """

  Scenario: Empty lines are not problems
    When I run "urn:urn-smith-tools:tool-build:operation:build-failure" with:
      """
      folder: "/t/a"
      stdout: "\n\nproblem\n\n"
      stderr: ""
      """
    Then the output is "result":
      """
      ["problem"]
      """

  Scenario: A line that only starts like a wrote line is a problem
    When I run "urn:urn-smith-tools:tool-build:operation:build-failure" with:
      """
      folder: "/t/a"
      stdout: "wrote\n wrote x\nwrotex\n"
      stderr: ""
      """
    Then the output is "result":
      """
      ["wrote", " wrote x", "wrotex"]
      """
