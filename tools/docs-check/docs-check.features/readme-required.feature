Feature: readme-required
  The folders that hold files other than Markdown and have no README
  Gives each folder of code a README that explains it

  Scenario: A folder of code with no README fails
    When I run "urn:urn-smith-tools:docs-check:operation:readme-required" with:
      """
      folders: 
        - dir: "src"
          other-files: true
          readme: false
      """
    Then the output is "result":
      """
      - rule: "readme-required"
        path: "src/README.md"
        message: "`src` holds files other than Markdown, so it needs a README"
      """

  Scenario: A folder of code with a README passes
    When I run "urn:urn-smith-tools:docs-check:operation:readme-required" with:
      """
      folders: 
        - dir: "src"
          other-files: true
          readme: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A folder of only Markdown needs no README
    When I run "urn:urn-smith-tools:docs-check:operation:readme-required" with:
      """
      folders: 
        - dir: "notes"
          other-files: false
          readme: false
      """
    Then the output is "result":
      """
      []
      """

  Scenario: The root with code and no README fails
    When I run "urn:urn-smith-tools:docs-check:operation:readme-required" with:
      """
      folders: 
        - dir: ""
          other-files: true
          readme: false
      """
    Then the output is "result":
      """
      - rule: "readme-required"
        path: "README.md"
        message: "the repository root holds files other than Markdown, so it needs a README"
      """

  Scenario: An optional folder needs no README
    When I run "urn:urn-smith-tools:docs-check:operation:readme-required" with:
      """
      folders: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An unlisted file does not count
    When I run "urn:urn-smith-tools:docs-check:operation:readme-required" with:
      """
      folders: 
        - dir: "lib"
          other-files: false
          readme: false
        - dir: "src"
          other-files: true
          readme: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Each folder fails in order
    When I run "urn:urn-smith-tools:docs-check:operation:readme-required" with:
      """
      folders: 
        - dir: "a"
          other-files: true
          readme: true
        - dir: "b"
          other-files: true
          readme: false
        - dir: "c"
          other-files: true
          readme: false
      """
    Then the output is "result":
      """
      - rule: "readme-required"
        path: "b/README.md"
        message: "`b` holds files other than Markdown, so it needs a README"
      - rule: "readme-required"
        path: "c/README.md"
        message: "`c` holds files other than Markdown, so it needs a README"
      """
