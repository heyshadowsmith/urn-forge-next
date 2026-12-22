Feature: is-test-file
  True for a path in tools or products/urn-smith that ends with .test.ts
  Tells the files that npm test runs from the files that they check

  Scenario: A test in tools is a test file
    When I run "urn:urn-smith-tools:pr-prep:operation:is-test-file" with:
      """
      path: "tools/a/sum.test.ts"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A test in the product is a test file
    When I run "urn:urn-smith-tools:pr-prep:operation:is-test-file" with:
      """
      path: "products/urn-smith/src/core.test.ts"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A source file is not a test file
    When I run "urn:urn-smith-tools:pr-prep:operation:is-test-file" with:
      """
      path: "tools/a/sum.ts"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A test outside the folders that npm test runs is not a test file
    When I run "urn:urn-smith-tools:pr-prep:operation:is-test-file" with:
      """
      path: "knowledge/a.test.ts"
      """
    Then the output is "result":
      """
      false
      """
