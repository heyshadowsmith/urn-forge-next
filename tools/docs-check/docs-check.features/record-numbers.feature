Feature: record-numbers
  The decision records that break the numbering from 0001 with no gaps, or that are not named NNNN-kebab-title.md
  Keeps each decision record easy to find by its number

  Scenario: Records numbered from 0001 with no gaps pass
    When I run "urn:urn-smith-tools:docs-check:operation:record-numbers" with:
      """
      folders: 
        - dir: "decisions"
          names: 
            - "0001-a.md"
            - "0002-b-c.md"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A gap in the numbers fails each record after it
    When I run "urn:urn-smith-tools:docs-check:operation:record-numbers" with:
      """
      folders: 
        - dir: "decisions"
          names: 
            - "0001-a.md"
            - "0003-c.md"
            - "0004-d.md"
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0003-c.md"
        message: "decision records are numbered from 0001 with no gaps; expected 0002"
      - rule: "decision-shape"
        path: "decisions/0004-d.md"
        message: "decision records are numbered from 0001 with no gaps; expected 0003"
      """

  Scenario: Numbers that do not start at 0001 fail
    When I run "urn:urn-smith-tools:docs-check:operation:record-numbers" with:
      """
      folders: 
        - dir: "decisions"
          names: 
            - "0002-a.md"
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-a.md"
        message: "decision records are numbered from 0001 with no gaps; expected 0001"
      """

  Scenario: A badly named file fails
    When I run "urn:urn-smith-tools:docs-check:operation:record-numbers" with:
      """
      folders: 
        - dir: "decisions"
          names: 
            - "0001-a.md"
            - "0002-Bad.md"
            - "0003-a--b.md"
            - "12-a.md"
            - "notes.md"
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-Bad.md"
        message: "a decision record is named NNNN-kebab-title.md"
      - rule: "decision-shape"
        path: "decisions/0003-a--b.md"
        message: "a decision record is named NNNN-kebab-title.md"
      - rule: "decision-shape"
        path: "decisions/12-a.md"
        message: "a decision record is named NNNN-kebab-title.md"
      - rule: "decision-shape"
        path: "decisions/notes.md"
        message: "a decision record is named NNNN-kebab-title.md"
      """

  Scenario: The README and the index are not records
    When I run "urn:urn-smith-tools:docs-check:operation:record-numbers" with:
      """
      folders: 
        - dir: "decisions"
          names: 
            - "0001-a.md"
            - "README.md"
            - "index.md"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A file that is not Markdown is not checked
    When I run "urn:urn-smith-tools:docs-check:operation:record-numbers" with:
      """
      folders: 
        - dir: "decisions"
          names: 
            - "0001-a.md"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Each folder of records counts from 0001
    When I run "urn:urn-smith-tools:docs-check:operation:record-numbers" with:
      """
      folders: 
        - dir: "decisions"
          names: 
            - "0001-a.md"
        - dir: "tools/decisions"
          names: 
            - "0001-b.md"
            - "0003-c.md"
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "tools/decisions/0003-c.md"
        message: "decision records are numbered from 0001 with no gaps; expected 0002"
      """

  Scenario: A record in a folder below does not count
    When I run "urn:urn-smith-tools:docs-check:operation:record-numbers" with:
      """
      folders: 
        - dir: "decisions"
          names: 
            - "0001-a.md"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: No records give no failures
    When I run "urn:urn-smith-tools:docs-check:operation:record-numbers" with:
      """
      folders: 
        - dir: "decisions"
          names: []
      """
    Then the output is "result":
      """
      []
      """
