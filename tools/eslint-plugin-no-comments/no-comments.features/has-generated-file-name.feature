Feature: has-generated-file-name
  True when the last part of the file name has .generated. or _generated. after at least one other character
  Uses the same marker as the build, so the linter skips exactly the files the build may write

  Scenario: A .generated. file
    When I run "urn:urn-smith-tools:no-comments:operation:has-generated-file-name" with:
      """
      file-name: "invoice.generated.ts"
      source: "const a = 1;"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A .generated. file in a folder
    When I run "urn:urn-smith-tools:no-comments:operation:has-generated-file-name" with:
      """
      file-name: "src/invoice.core.generated.ts"
      source: "const a = 1;"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A _generated file
    When I run "urn:urn-smith-tools:no-comments:operation:has-generated-file-name" with:
      """
      file-name: "invoice_generated.go"
      source: "const a = 1;"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A plain file
    When I run "urn:urn-smith-tools:no-comments:operation:has-generated-file-name" with:
      """
      file-name: "invoice.ts"
      source: "const a = 1;"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A file with the old .gen. marker
    When I run "urn:urn-smith-tools:no-comments:operation:has-generated-file-name" with:
      """
      file-name: "invoice.gen.ts"
      source: "const a = 1;"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A generated folder
    When I run "urn:urn-smith-tools:no-comments:operation:has-generated-file-name" with:
      """
      file-name: "generated/invoice.ts"
      source: "const a = 1;"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A .generated folder
    When I run "urn:urn-smith-tools:no-comments:operation:has-generated-file-name" with:
      """
      file-name: "a.generated/b.ts"
      source: "const a = 1;"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A name that starts with .generated.
    When I run "urn:urn-smith-tools:no-comments:operation:has-generated-file-name" with:
      """
      file-name: ".generated.ts"
      source: "const a = 1;"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A name that starts with _generated
    When I run "urn:urn-smith-tools:no-comments:operation:has-generated-file-name" with:
      """
      file-name: "_generated.ts"
      source: "const a = 1;"
      """
    Then the output is "result":
      """
      false
      """
