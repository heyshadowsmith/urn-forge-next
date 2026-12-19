Feature: duplicates
  The lines that repeat a sentence of an earlier file, once for each sentence and file
  Keeps each fact of the docs in one place

  Scenario: A sentence in two files is a duplicate in the second
    When I run "urn:urn-smith-tools:docs-check:operation:duplicates" with:
      """
      docs: 
        - path: "a.md"
          lines: 
            - number: 1
              text: "# A"
            - number: 2
              text: ""
            - number: 3
              text: "The risk map holds every rule of the scan."
            - number: 4
              text: ""
        - path: "b.md"
          lines: 
            - number: 1
              text: "# B"
            - number: 2
              text: ""
            - number: 3
              text: "The **risk map** holds every rule of the scan!"
            - number: 4
              text: ""
      min-words: 6
      """
    Then the output is "result":
      """
      - rule: "no-duplicates"
        path: "b.md"
        line: 3
        message: "repeats a sentence from `a.md`; keep it in one place and link to it"
      """

  Scenario: A sentence twice in one file is not a duplicate
    When I run "urn:urn-smith-tools:docs-check:operation:duplicates" with:
      """
      docs: 
        - path: "a.md"
          lines: 
            - number: 1
              text: "The risk map holds every rule."
            - number: 2
              text: ""
            - number: 3
              text: "The risk map holds every rule."
            - number: 4
              text: ""
      min-words: 4
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A short line is not a sentence
    When I run "urn:urn-smith-tools:docs-check:operation:duplicates" with:
      """
      docs: 
        - path: "a.md"
          lines: 
            - number: 1
              text: "One two three"
            - number: 2
              text: ""
        - path: "b.md"
          lines: 
            - number: 1
              text: "One two three"
            - number: 2
              text: ""
      min-words: 4
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A line of exactly the fewest words counts
    When I run "urn:urn-smith-tools:docs-check:operation:duplicates" with:
      """
      docs: 
        - path: "a.md"
          lines: 
            - number: 1
              text: "One two three four"
            - number: 2
              text: ""
        - path: "b.md"
          lines: 
            - number: 1
              text: "One two three four"
            - number: 2
              text: ""
      min-words: 4
      """
    Then the output is "result":
      """
      - rule: "no-duplicates"
        path: "b.md"
        line: 1
        message: "repeats a sentence from `a.md`; keep it in one place and link to it"
      """

  Scenario: Table rows are not sentences
    When I run "urn:urn-smith-tools:docs-check:operation:duplicates" with:
      """
      docs: 
        - path: "a.md"
          lines: 
            - number: 1
              text: "| one two three four |"
            - number: 2
              text: ""
        - path: "b.md"
          lines: 
            - number: 1
              text: "| one two three four |"
            - number: 2
              text: ""
      min-words: 4
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A sentence repeated in one file is reported once
    When I run "urn:urn-smith-tools:docs-check:operation:duplicates" with:
      """
      docs: 
        - path: "a.md"
          lines: 
            - number: 1
              text: "One two three four"
            - number: 2
              text: ""
        - path: "b.md"
          lines: 
            - number: 1
              text: "One two three four"
            - number: 2
              text: ""
            - number: 3
              text: "One two three four"
            - number: 4
              text: ""
      min-words: 4
      """
    Then the output is "result":
      """
      - rule: "no-duplicates"
        path: "b.md"
        line: 1
        message: "repeats a sentence from `a.md`; keep it in one place and link to it"
      """

  Scenario: Each later file reports the first file
    When I run "urn:urn-smith-tools:docs-check:operation:duplicates" with:
      """
      docs: 
        - path: "a.md"
          lines: 
            - number: 1
              text: "One two three four"
            - number: 2
              text: ""
        - path: "b.md"
          lines: 
            - number: 1
              text: "One two three four"
            - number: 2
              text: ""
        - path: "c.md"
          lines: 
            - number: 1
              text: "One two three four"
            - number: 2
              text: ""
      min-words: 4
      """
    Then the output is "result":
      """
      - rule: "no-duplicates"
        path: "b.md"
        line: 1
        message: "repeats a sentence from `a.md`; keep it in one place and link to it"
      - rule: "no-duplicates"
        path: "c.md"
        line: 1
        message: "repeats a sentence from `a.md`; keep it in one place and link to it"
      """

  Scenario: Different sentences pass
    When I run "urn:urn-smith-tools:docs-check:operation:duplicates" with:
      """
      docs: 
        - path: "a.md"
          lines: 
            - number: 1
              text: "One two three four"
            - number: 2
              text: ""
        - path: "b.md"
          lines: 
            - number: 1
              text: "Five six seven eight"
            - number: 2
              text: ""
      min-words: 4
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Fenced lines are not sentences
    When I run "urn:urn-smith-tools:docs-check:operation:duplicates" with:
      """
      docs: 
        - path: "a.md"
          lines: 
            - number: 4
              text: ""
        - path: "b.md"
          lines: 
            - number: 4
              text: ""
      min-words: 4
      """
    Then the output is "result":
      """
      []
      """
