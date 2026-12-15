Feature: has-gen-marker
  True when the last part of the file name has .gen. or _gen. after at least one other character
  Uses the same marker as the build, so the linter skips exactly the files the build may write

  Scenario: A .gen. file
    When I run "urn:urn-smith-tools:no-comments:operation:has-gen-marker" with:
      """
      file-name: "invoice.gen.ts"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A .gen. file in a folder
    When I run "urn:urn-smith-tools:no-comments:operation:has-gen-marker" with:
      """
      file-name: "src/invoice.core.gen.ts"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A _gen file
    When I run "urn:urn-smith-tools:no-comments:operation:has-gen-marker" with:
      """
      file-name: "invoice_gen.go"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A plain file
    When I run "urn:urn-smith-tools:no-comments:operation:has-gen-marker" with:
      """
      file-name: "invoice.ts"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A .generated. file
    When I run "urn:urn-smith-tools:no-comments:operation:has-gen-marker" with:
      """
      file-name: "invoice.generated.ts"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A gen folder
    When I run "urn:urn-smith-tools:no-comments:operation:has-gen-marker" with:
      """
      file-name: "gen/invoice.ts"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A .gen folder
    When I run "urn:urn-smith-tools:no-comments:operation:has-gen-marker" with:
      """
      file-name: "a.gen/b.ts"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A name that starts with .gen.
    When I run "urn:urn-smith-tools:no-comments:operation:has-gen-marker" with:
      """
      file-name: ".gen.ts"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A name that starts with _gen
    When I run "urn:urn-smith-tools:no-comments:operation:has-gen-marker" with:
      """
      file-name: "_gen.ts"
      """
    Then the output is "result":
      """
      false
      """
