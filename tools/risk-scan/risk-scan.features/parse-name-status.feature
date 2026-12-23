Feature: parse-name-status
  Each changed file of the fields, with R for a rename and its two paths, and M for each code that is not A, D or R
  Reads which files a change touches, and how

  Scenario: Each kind of change
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-name-status" with:
      """
      fields:
        - "A"
        - "new.ts"
        - "M"
        - "old.ts"
        - "D"
        - "gone.ts"
        - "R095"
        - "a.ts"
        - "b.ts"
        - ""
      """
    Then the output is "result":
      """
      - status: "A"
        old-path: "new.ts"
        path: "new.ts"
      - status: "M"
        old-path: "old.ts"
        path: "old.ts"
      - status: "D"
        old-path: "gone.ts"
        path: "gone.ts"
      - status: "R"
        old-path: "a.ts"
        path: "b.ts"
      """

  Scenario: Another code counts as a change
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-name-status" with:
      """
      fields:
        - "T"
        - "link"
        - "C075"
        - "x"
        - ""
      """
    Then the output is "result":
      """
      - status: "M"
        old-path: "link"
        path: "link"
      - status: "M"
        old-path: "x"
        path: "x"
      """

  Scenario: Fields with no empty one at the end
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-name-status" with:
      """
      fields:
        - "A"
        - "new.ts"
      """
    Then the output is "result":
      """
      - status: "A"
        old-path: "new.ts"
        path: "new.ts"
      """

  Scenario: No fields but the last empty one
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-name-status" with:
      """
      fields:
        - ""
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A rename at the end
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-name-status" with:
      """
      fields:
        - "R100"
        - "x/a.md"
        - "y/a.md"
        - ""
      """
    Then the output is "result":
      """
      - status: "R"
        old-path: "x/a.md"
        path: "y/a.md"
      """

  Scenario: A change after a rename
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-name-status" with:
      """
      fields:
        - "R100"
        - "a.ts"
        - "b.ts"
        - "A"
        - "c.ts"
        - ""
      """
    Then the output is "result":
      """
      - status: "R"
        old-path: "a.ts"
        path: "b.ts"
      - status: "A"
        old-path: "c.ts"
        path: "c.ts"
      """
