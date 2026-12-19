Feature: doc-blocks
  The headings, lists, paragraphs, tables and other blocks of the prose of a Markdown file
  Lets the shape rules read a file block by block

  Scenario: Blocks group headings, paragraphs, lists and tables
    When I run "urn:urn-smith-tools:docs-check:operation:doc-blocks" with:
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "# T"
        - number: 2
          text: ""
        - number: 3
          text: "One."
        - number: 4
          text: "Two."
        - number: 5
          text: ""
        - number: 6
          text: "## L"
        - number: 7
          text: ""
        - number: 8
          text: "- a"
        - number: 9
          text: "  more"
        - number: 10
          text: "- b"
        - number: 11
          text: ""
        - number: 12
          text: "| x |"
        - number: 13
          text: "| - |"
        - number: 14
          text: ""
        - number: 15
          text: "> q"
        - number: 16
          text: ""
      fenced: []
      links: []
      code: []
      """
    Then the output is "result":
      """
      - kind: "heading"
        level: 1
        title: "T"
        lines: 
          - number: 1
            text: "# T"
      - kind: "paragraph"
        lines: 
          - number: 3
            text: "One."
          - number: 4
            text: "Two."
      - kind: "heading"
        level: 2
        title: "L"
        lines: 
          - number: 6
            text: "## L"
      - kind: "list"
        lines: 
          - number: 8
            text: "- a"
          - number: 9
            text: "  more"
          - number: 10
            text: "- b"
      - kind: "table"
        lines: 
          - number: 12
            text: "| x |"
          - number: 13
            text: "| - |"
      - kind: "other"
        lines: 
          - number: 15
            text: "> q"
      """

  Scenario: A heading ends the block before it
    When I run "urn:urn-smith-tools:docs-check:operation:doc-blocks" with:
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "Para"
        - number: 2
          text: "# H"
        - number: 3
          text: "Para two"
        - number: 4
          text: ""
      fenced: []
      links: []
      code: []
      """
    Then the output is "result":
      """
      - kind: "paragraph"
        lines: 
          - number: 1
            text: "Para"
      - kind: "heading"
        level: 1
        title: "H"
        lines: 
          - number: 2
            text: "# H"
      - kind: "paragraph"
        lines: 
          - number: 3
            text: "Para two"
      """

  Scenario: A heading keeps its level and its trimmed title
    When I run "urn:urn-smith-tools:docs-check:operation:doc-blocks" with:
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "###   Three  "
        - number: 2
          text: "###### Six"
        - number: 3
          text: "####### Seven"
        - number: 4
          text: ""
      fenced: []
      links: []
      code: []
      """
    Then the output is "result":
      """
      - kind: "heading"
        level: 3
        title: "Three"
        lines: 
          - number: 1
            text: "###   Three  "
      - kind: "heading"
        level: 6
        title: "Six"
        lines: 
          - number: 2
            text: "###### Six"
      - kind: "paragraph"
        lines: 
          - number: 3
            text: "####### Seven"
      """

  Scenario: A hash with no space is a paragraph
    When I run "urn:urn-smith-tools:docs-check:operation:doc-blocks" with:
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "#tag"
        - number: 2
          text: ""
      fenced: []
      links: []
      code: []
      """
    Then the output is "result":
      """
      - kind: "paragraph"
        lines: 
          - number: 1
            text: "#tag"
      """

  Scenario: Numbered, star and plus items are list items
    When I run "urn:urn-smith-tools:docs-check:operation:doc-blocks" with:
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "1. a"
        - number: 2
          text: "* b"
        - number: 3
          text: "+ c"
        - number: 4
          text: "10. d"
        - number: 5
          text: ""
      fenced: []
      links: []
      code: []
      """
    Then the output is "result":
      """
      - kind: "list"
        lines: 
          - number: 1
            text: "1. a"
          - number: 2
            text: "* b"
          - number: 3
            text: "+ c"
          - number: 4
            text: "10. d"
      """

  Scenario: An indented line continues a list but not a paragraph
    When I run "urn:urn-smith-tools:docs-check:operation:doc-blocks" with:
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "- a"
        - number: 2
          text: "  b"
        - number: 3
          text: ""
        - number: 4
          text: "P"
        - number: 5
          text: "  q"
        - number: 6
          text: ""
      fenced: []
      links: []
      code: []
      """
    Then the output is "result":
      """
      - kind: "list"
        lines: 
          - number: 1
            text: "- a"
          - number: 2
            text: "  b"
      - kind: "paragraph"
        lines: 
          - number: 4
            text: "P"
          - number: 5
            text: "  q"
      """

  Scenario: A change of kind starts a new block
    When I run "urn:urn-smith-tools:docs-check:operation:doc-blocks" with:
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "Para"
        - number: 2
          text: "- item"
        - number: 3
          text: "| t |"
        - number: 4
          text: "<div>"
        - number: 5
          text: "> quote"
        - number: 6
          text: "Para"
        - number: 7
          text: ""
      fenced: []
      links: []
      code: []
      """
    Then the output is "result":
      """
      - kind: "paragraph"
        lines: 
          - number: 1
            text: "Para"
      - kind: "list"
        lines: 
          - number: 2
            text: "- item"
      - kind: "table"
        lines: 
          - number: 3
            text: "| t |"
      - kind: "other"
        lines: 
          - number: 4
            text: "<div>"
          - number: 5
            text: "> quote"
      - kind: "paragraph"
        lines: 
          - number: 6
            text: "Para"
      """

  Scenario: A list item right after a table starts a list
    When I run "urn:urn-smith-tools:docs-check:operation:doc-blocks" with:
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "| a |"
        - number: 2
          text: "- b"
        - number: 3
          text: ""
      fenced: []
      links: []
      code: []
      """
    Then the output is "result":
      """
      - kind: "table"
        lines: 
          - number: 1
            text: "| a |"
      - kind: "list"
        lines: 
          - number: 2
            text: "- b"
      """

  Scenario: An indented line after a table starts a paragraph
    When I run "urn:urn-smith-tools:docs-check:operation:doc-blocks" with:
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "| a |"
        - number: 2
          text: "  b"
        - number: 3
          text: ""
      fenced: []
      links: []
      code: []
      """
    Then the output is "result":
      """
      - kind: "table"
        lines: 
          - number: 1
            text: "| a |"
      - kind: "paragraph"
        lines: 
          - number: 2
            text: "  b"
      """

  Scenario: Lines with only spaces end a block
    When I run "urn:urn-smith-tools:docs-check:operation:doc-blocks" with:
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "a"
        - number: 2
          text: "   "
        - number: 3
          text: "b"
        - number: 4
          text: ""
      fenced: []
      links: []
      code: []
      """
    Then the output is "result":
      """
      - kind: "paragraph"
        lines: 
          - number: 1
            text: "a"
      - kind: "paragraph"
        lines: 
          - number: 3
            text: "b"
      """

  Scenario: Fenced lines are not blocks
    When I run "urn:urn-smith-tools:docs-check:operation:doc-blocks" with:
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "a"
        - number: 5
          text: "b"
        - number: 6
          text: ""
      fenced: 
        - number: 3
          text: "- x"
      links: []
      code: []
      """
    Then the output is "result":
      """
      - kind: "paragraph"
        lines: 
          - number: 1
            text: "a"
          - number: 5
            text: "b"
      """
