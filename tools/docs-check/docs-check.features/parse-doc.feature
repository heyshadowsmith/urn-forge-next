Feature: parse-doc
  A Markdown file split into prose and fenced lines, without its frontmatter, with the links and code spans of its prose
  Lets each docs rule read only the prose of a file

  Scenario: Frontmatter and fenced code stay out of the prose
    When I run "urn:urn-smith-tools:docs-check:operation:parse-doc" with:
      """
      text: "---\ntitle: x\n---\n# A\n\nSee [b](b.md) and `c/d.ts`.\n\n```sh\nnpm run x [e](e.md)\n```\n"
      """
    Then the output is "result":
      """
      frontmatter: true
      prose: 
        - number: 4
          text: "# A"
        - number: 5
          text: ""
        - number: 6
          text: "See [b](b.md) and `c/d.ts`."
        - number: 7
          text: ""
        - number: 11
          text: ""
      fenced: 
        - number: 9
          text: "npm run x [e](e.md)"
      links: 
        - target: "b.md"
          line: 6
      code: 
        - target: "c/d.ts"
          line: 6
      """

  Scenario: Links inside inline code are not links, and images are
    When I run "urn:urn-smith-tools:docs-check:operation:parse-doc" with:
      """
      text: "`[a](a.md)` ![i](i.png)\n"
      """
    Then the output is "result":
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "`[a](a.md)` ![i](i.png)"
        - number: 2
          text: ""
      fenced: []
      links: 
        - target: "i.png"
          line: 1
      code: 
        - target: "[a](a.md)"
          line: 1
      """

  Scenario: A link with a title keeps only its target
    When I run "urn:urn-smith-tools:docs-check:operation:parse-doc" with:
      """
      text: "See [a](a.md \"The A page\") and [b](b.md#part).\n"
      """
    Then the output is "result":
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "See [a](a.md \"The A page\") and [b](b.md#part)."
        - number: 2
          text: ""
      fenced: []
      links: 
        - target: "a.md"
          line: 1
        - target: "b.md#part"
          line: 1
      code: []
      """

  Scenario: Windows line ends read as plain line ends
    When I run "urn:urn-smith-tools:docs-check:operation:parse-doc" with:
      """
      text: "# A\r\n\r\nOne [x](x.md).\r\n"
      """
    Then the output is "result":
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "# A"
        - number: 2
          text: ""
        - number: 3
          text: "One [x](x.md)."
        - number: 4
          text: ""
      fenced: []
      links: 
        - target: "x.md"
          line: 3
      code: []
      """

  Scenario: A first line of dashes with no closing line is prose
    When I run "urn:urn-smith-tools:docs-check:operation:parse-doc" with:
      """
      text: "---\n# A\n"
      """
    Then the output is "result":
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "---"
        - number: 2
          text: "# A"
        - number: 3
          text: ""
      fenced: []
      links: []
      code: []
      """

  Scenario: A closing line right after the first is not frontmatter
    When I run "urn:urn-smith-tools:docs-check:operation:parse-doc" with:
      """
      text: "---\n---\nBody\n"
      """
    Then the output is "result":
      """
      frontmatter: true
      prose: 
        - number: 3
          text: "Body"
        - number: 4
          text: ""
      fenced: []
      links: []
      code: []
      """

  Scenario: Frontmatter that is not on the first line is prose
    When I run "urn:urn-smith-tools:docs-check:operation:parse-doc" with:
      """
      text: "\n---\na: b\n---\n"
      """
    Then the output is "result":
      """
      frontmatter: false
      prose: 
        - number: 1
          text: ""
        - number: 2
          text: "---"
        - number: 3
          text: "a: b"
        - number: 4
          text: "---"
        - number: 5
          text: ""
      fenced: []
      links: []
      code: []
      """

  Scenario: A tilde fence closes only with a tilde fence
    When I run "urn:urn-smith-tools:docs-check:operation:parse-doc" with:
      """
      text: "~~~\n```\n[a](a.md)\n~~~\nAfter [b](b.md)\n"
      """
    Then the output is "result":
      """
      frontmatter: false
      prose: 
        - number: 5
          text: "After [b](b.md)"
        - number: 6
          text: ""
      fenced: 
        - number: 2
          text: "```"
        - number: 3
          text: "[a](a.md)"
      links: 
        - target: "b.md"
          line: 5
      code: []
      """

  Scenario: A backtick fence closes only with a backtick fence
    When I run "urn:urn-smith-tools:docs-check:operation:parse-doc" with:
      """
      text: "```js\n~~~\n```\n`x`\n"
      """
    Then the output is "result":
      """
      frontmatter: false
      prose: 
        - number: 4
          text: "`x`"
        - number: 5
          text: ""
      fenced: 
        - number: 2
          text: "~~~"
      links: []
      code: 
        - target: "x"
          line: 4
      """

  Scenario: An indented fence still opens and closes
    When I run "urn:urn-smith-tools:docs-check:operation:parse-doc" with:
      """
      text: "  ```\n  code\n  ```\ntext\n"
      """
    Then the output is "result":
      """
      frontmatter: false
      prose: 
        - number: 4
          text: "text"
        - number: 5
          text: ""
      fenced: 
        - number: 2
          text: "  code"
      links: []
      code: []
      """

  Scenario: A fence that never closes holds the rest of the file
    When I run "urn:urn-smith-tools:docs-check:operation:parse-doc" with:
      """
      text: "a\n```\nb\nc"
      """
    Then the output is "result":
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "a"
      fenced: 
        - number: 3
          text: "b"
        - number: 4
          text: "c"
      links: []
      code: []
      """

  Scenario: Several links and spans on one line keep their order
    When I run "urn:urn-smith-tools:docs-check:operation:parse-doc" with:
      """
      text: "[a](a.md) `x` [b](b.md) `y` ![c](c.png)\n"
      """
    Then the output is "result":
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "[a](a.md) `x` [b](b.md) `y` ![c](c.png)"
        - number: 2
          text: ""
      fenced: []
      links: 
        - target: "a.md"
          line: 1
        - target: "b.md"
          line: 1
        - target: "c.png"
          line: 1
      code: 
        - target: "x"
          line: 1
        - target: "y"
          line: 1
      """

  Scenario: An empty file has one empty line of prose
    When I run "urn:urn-smith-tools:docs-check:operation:parse-doc" with:
      """
      text: ""
      """
    Then the output is "result":
      """
      frontmatter: false
      prose: 
        - number: 1
          text: ""
      fenced: []
      links: []
      code: []
      """

  Scenario: A link with spaces in its target is not a link
    When I run "urn:urn-smith-tools:docs-check:operation:parse-doc" with:
      """
      text: "[a](a b.md) [c]()\n"
      """
    Then the output is "result":
      """
      frontmatter: false
      prose: 
        - number: 1
          text: "[a](a b.md) [c]()"
        - number: 2
          text: ""
      fenced: []
      links: []
      code: []
      """
