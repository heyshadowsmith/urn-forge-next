Feature: dropped-files
  The files that a copy from another project dropped and that are back in the repository
  Keeps dropped files out of each copy after an update

  Scenario: A dropped file that is back fails
    When I run "urn:urn-smith-tools:docs-check:operation:dropped-files" with:
      """
      dropped: 
        - "/skills/x/a.md"
      files: 
        - "skills/x/a.md"
        - "skills/x/b.md"
      """
    Then the output is "result":
      """
      - rule: "vendored-dropped"
        path: "skills/x/a.md"
        message: "this file was dropped from a copy from another project, so delete it again after each update of the copy"
      """

  Scenario: A dropped file that is gone passes
    When I run "urn:urn-smith-tools:docs-check:operation:dropped-files" with:
      """
      dropped: 
        - "/skills/x/a.md"
      files: 
        - "skills/x/b.md"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Each dropped file that is back fails in order
    When I run "urn:urn-smith-tools:docs-check:operation:dropped-files" with:
      """
      dropped: 
        - "/c.md"
        - "/a.md"
        - "/z.md"
      files: 
        - "a.md"
        - "b.md"
        - "c.md"
      """
    Then the output is "result":
      """
      - rule: "vendored-dropped"
        path: "c.md"
        message: "this file was dropped from a copy from another project, so delete it again after each update of the copy"
      - rule: "vendored-dropped"
        path: "a.md"
        message: "this file was dropped from a copy from another project, so delete it again after each update of the copy"
      """

  Scenario: No dropped files give no failures
    When I run "urn:urn-smith-tools:docs-check:operation:dropped-files" with:
      """
      dropped: []
      files: 
        - "a.md"
      """
    Then the output is "result":
      """
      []
      """
