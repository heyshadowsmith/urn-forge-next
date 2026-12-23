Feature: doc-shape
  The problem in the shape of a README, an index or a page, or none
  Keeps each README, index and page in the shape of its layer

  Scenario: A README with a purpose and its lists passes
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 1
              text: "# X"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "This holds x."
        - kind: "heading"
          level: 2
          title: "Contents"
          lines: 
            - number: 5
              text: "## Contents"
        - kind: "list"
          lines: 
            - number: 7
              text: "- [`a.ts`](a.ts) does a."
            - number: 8
              text: "- [`b/`](b/README.md) holds b."
        - kind: "heading"
          level: 2
          title: "Dependencies"
          lines: 
            - number: 10
              text: "## Dependencies"
        - kind: "list"
          lines: 
            - number: 12
              text: "- Node.js 24"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A README with only an H1 and a purpose passes
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 1
              text: "# X"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "This holds x."
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An empty README has no H1
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: []
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "tools/x/README.md"
        message: "a README starts with one H1"
      """

  Scenario: A README that starts with an H2 has no H1
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "heading"
          level: 2
          title: "X"
          lines: 
            - number: 1
              text: "## X"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "This holds x."
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "tools/x/README.md"
        line: 1
        message: "a README starts with one H1"
      """

  Scenario: A README that starts with text has no H1
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "paragraph"
          lines: 
            - number: 1
              text: "Text"
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "tools/x/README.md"
        line: 1
        message: "a README starts with one H1"
      """

  Scenario: A README may start with one logo picture before its H1
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "README.md"
      layer: "readme"
      blocks: 
        - kind: "other"
          lines: 
            - number: 1
              text: "<picture>"
            - number: 2
              text: "  <img alt=\"urn:smith\" src=\"logo.svg\">"
            - number: 3
              text: "</picture>"
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 5
              text: "# X"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "This holds x."
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A README with two logo pictures before its H1 has no H1 after the first
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "README.md"
      layer: "readme"
      blocks: 
        - kind: "other"
          lines: 
            - number: 1
              text: "<picture>"
            - number: 2
              text: "  <img alt=\"urn:smith\" src=\"logo.svg\">"
            - number: 3
              text: "</picture>"
        - kind: "other"
          lines: 
            - number: 5
              text: "<picture>"
            - number: 6
              text: "  <img alt=\"urn:smith\" src=\"logo.svg\">"
            - number: 7
              text: "</picture>"
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 9
              text: "# X"
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "README.md"
        line: 5
        message: "a README starts with one H1"
      """

  Scenario: A README that starts with other HTML has no H1
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "README.md"
      layer: "readme"
      blocks: 
        - kind: "other"
          lines: 
            - number: 1
              text: "<div>Hi</div>"
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 3
              text: "# X"
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "README.md"
        line: 1
        message: "a README starts with one H1"
      """

  Scenario: A README with no purpose points at the H1
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 1
              text: "# X"
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "tools/x/README.md"
        line: 1
        message: "the H1 is followed by exactly one purpose sentence"
      """

  Scenario: A README with a list for a purpose fails
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 1
              text: "# X"
        - kind: "list"
          lines: 
            - number: 3
              text: "- a"
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "tools/x/README.md"
        line: 3
        message: "the H1 is followed by exactly one purpose sentence"
      """

  Scenario: A purpose of two lines fails
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 1
              text: "# X"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "One."
            - number: 4
              text: "Two."
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "tools/x/README.md"
        line: 3
        message: "the H1 is followed by exactly one purpose sentence"
      """

  Scenario: A third-level section fails
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 1
              text: "# X"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "This holds x."
        - kind: "heading"
          level: 3
          title: "Contents"
          lines: 
            - number: 5
              text: "### Contents"
        - kind: "list"
          lines: 
            - number: 7
              text: "- [a](a.md) a."
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "tools/x/README.md"
        line: 5
        message: "only \"## Contents\" and \"## Dependencies\" sections are allowed; move \"Contents\" to a page and link it"
      """

  Scenario: A section with another name fails
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 1
              text: "# X"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "This holds x."
        - kind: "heading"
          level: 2
          title: "Usage"
          lines: 
            - number: 5
              text: "## Usage"
        - kind: "list"
          lines: 
            - number: 7
              text: "- a"
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "tools/x/README.md"
        line: 5
        message: "only \"## Contents\" and \"## Dependencies\" sections are allowed; move \"Usage\" to a page and link it"
      """

  Scenario: Text after the purpose and before a section fails
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 1
              text: "# X"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "This holds x."
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "More text."
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "tools/x/README.md"
        line: 5
        message: "everything after the purpose sentence is a list under ## Contents or ## Dependencies"
      """

  Scenario: A list before any section fails
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 1
              text: "# X"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "This holds x."
        - kind: "list"
          lines: 
            - number: 5
              text: "- [a](a.md) a."
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "tools/x/README.md"
        line: 5
        message: "everything after the purpose sentence is a list under ## Contents or ## Dependencies"
      """

  Scenario: A paragraph in a section fails
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 1
              text: "# X"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "This holds x."
        - kind: "heading"
          level: 2
          title: "Dependencies"
          lines: 
            - number: 5
              text: "## Dependencies"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "Node."
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "tools/x/README.md"
        line: 7
        message: "everything after the purpose sentence is a list under ## Contents or ## Dependencies"
      """

  Scenario: A list item on two lines fails
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 1
              text: "# X"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "This holds x."
        - kind: "heading"
          level: 2
          title: "Dependencies"
          lines: 
            - number: 5
              text: "## Dependencies"
        - kind: "list"
          lines: 
            - number: 7
              text: "- Node"
            - number: 8
              text: "  24"
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "tools/x/README.md"
        line: 8
        message: "each list item is one line"
      """

  Scenario: A Contents item without a link first fails
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 1
              text: "# X"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "This holds x."
        - kind: "heading"
          level: 2
          title: "Contents"
          lines: 
            - number: 5
              text: "## Contents"
        - kind: "list"
          lines: 
            - number: 7
              text: "- a.ts does a."
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "tools/x/README.md"
        line: 7
        message: "each Contents item starts with a link"
      """

  Scenario: A Dependencies item needs no link
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 1
              text: "# X"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "This holds x."
        - kind: "heading"
          level: 2
          title: "Dependencies"
          lines: 
            - number: 5
              text: "## Dependencies"
        - kind: "list"
          lines: 
            - number: 7
              text: "- Node.js 24"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: The first bad item of a list is the one reported
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 1
              text: "# X"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "This holds x."
        - kind: "heading"
          level: 2
          title: "Contents"
          lines: 
            - number: 5
              text: "## Contents"
        - kind: "list"
          lines: 
            - number: 7
              text: "- [a](a.md) a."
            - number: 8
              text: "- b has no link."
            - number: 9
              text: "  and a second line"
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "tools/x/README.md"
        line: 8
        message: "each Contents item starts with a link"
      """

  Scenario: A Contents item on two lines fails as one line
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 1
              text: "# X"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "This holds x."
        - kind: "heading"
          level: 2
          title: "Contents"
          lines: 
            - number: 5
              text: "## Contents"
        - kind: "list"
          lines: 
            - number: 7
              text: "- [a](a.md) a."
            - number: 8
              text: "  more"
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "tools/x/README.md"
        line: 8
        message: "each list item is one line"
      """

  Scenario: A numbered list item is not a list item of one line
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "tools/x/README.md"
      layer: "readme"
      blocks: 
        - kind: "heading"
          level: 1
          title: "X"
          lines: 
            - number: 1
              text: "# X"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "This holds x."
        - kind: "heading"
          level: 2
          title: "Dependencies"
          lines: 
            - number: 5
              text: "## Dependencies"
        - kind: "list"
          lines: 
            - number: 7
              text: "1. Node"
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "tools/x/README.md"
        line: 7
        message: "each list item is one line"
      """

  Scenario: An index with headings and lists passes
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "site/index.md"
      layer: "index"
      blocks: 
        - kind: "heading"
          level: 1
          title: "Site"
          lines: 
            - number: 1
              text: "# Site"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "This is the site."
        - kind: "heading"
          level: 2
          title: "Pages"
          lines: 
            - number: 5
              text: "## Pages"
        - kind: "list"
          lines: 
            - number: 7
              text: "- [A](a.md)"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An index with no H1 fails
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "site/index.md"
      layer: "index"
      blocks: 
        - kind: "paragraph"
          lines: 
            - number: 1
              text: "Text"
      """
    Then the output is "result":
      """
      - rule: "index-shape"
        path: "site/index.md"
        line: 1
        message: "an index starts with one H1"
      """

  Scenario: An index with text before its H1 points at the text
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "site/index.md"
      layer: "index"
      blocks: 
        - kind: "paragraph"
          lines: 
            - number: 1
              text: "Text"
        - kind: "heading"
          level: 1
          title: "Site"
          lines: 
            - number: 3
              text: "# Site"
      """
    Then the output is "result":
      """
      - rule: "index-shape"
        path: "site/index.md"
        line: 1
        message: "an index starts with one H1"
      """

  Scenario: An index that starts with an H3 fails
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "site/index.md"
      layer: "index"
      blocks: 
        - kind: "heading"
          level: 3
          title: "Site"
          lines: 
            - number: 1
              text: "### Site"
      """
    Then the output is "result":
      """
      - rule: "index-shape"
        path: "site/index.md"
        line: 1
        message: "an index starts with one H1"
      """

  Scenario: An index with no purpose fails
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "site/index.md"
      layer: "index"
      blocks: 
        - kind: "heading"
          level: 1
          title: "Site"
          lines: 
            - number: 1
              text: "# Site"
        - kind: "heading"
          level: 2
          title: "Pages"
          lines: 
            - number: 3
              text: "## Pages"
      """
    Then the output is "result":
      """
      - rule: "index-shape"
        path: "site/index.md"
        line: 3
        message: "the H1 is followed by exactly one purpose sentence"
      """

  Scenario: An index with a paragraph after its purpose fails
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "site/index.md"
      layer: "index"
      blocks: 
        - kind: "heading"
          level: 1
          title: "Site"
          lines: 
            - number: 1
              text: "# Site"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "This is the site."
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "More."
      """
    Then the output is "result":
      """
      - rule: "index-shape"
        path: "site/index.md"
        line: 5
        message: "after the purpose sentence, an index holds only headings and lists of links"
      """

  Scenario: A page with a summary passes
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "site/a.md"
      layer: "page"
      blocks: 
        - kind: "heading"
          level: 1
          title: "Page"
          lines: 
            - number: 1
              text: "# Page"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "This page says one thing."
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "More text."
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A page with no H1 fails
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "site/a.md"
      layer: "page"
      blocks: 
        - kind: "paragraph"
          lines: 
            - number: 1
              text: "Text"
      """
    Then the output is "result":
      """
      - rule: "page-summary"
        path: "site/a.md"
        line: 1
        message: "a page starts with one H1"
      """

  Scenario: A page that starts with an H2 fails
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "site/a.md"
      layer: "page"
      blocks: 
        - kind: "heading"
          level: 2
          title: "Page"
          lines: 
            - number: 1
              text: "## Page"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Summary."
      """
    Then the output is "result":
      """
      - rule: "page-summary"
        path: "site/a.md"
        line: 1
        message: "a page starts with one H1"
      """

  Scenario: A page with no summary fails
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "site/a.md"
      layer: "page"
      blocks: 
        - kind: "heading"
          level: 1
          title: "Page"
          lines: 
            - number: 1
              text: "# Page"
        - kind: "list"
          lines: 
            - number: 3
              text: "- a list"
      """
    Then the output is "result":
      """
      - rule: "page-summary"
        path: "site/a.md"
        line: 3
        message: "the H1 is followed by a one-sentence summary"
      """

  Scenario: An empty page has no H1
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "site/a.md"
      layer: "page"
      blocks: []
      """
    Then the output is "result":
      """
      - rule: "page-summary"
        path: "site/a.md"
        message: "a page starts with one H1"
      """

  Scenario: A logo picture with other HTML in its block is not a banner
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "README.md"
      layer: "readme"
      blocks:
        - kind: "other"
          lines:
            - number: 1
              text: "<picture>"
            - number: 2
              text: "<div>Hi</div>"
        - kind: "heading"
          level: 1
          title: "X"
          lines:
            - number: 4
              text: "# X"
        - kind: "paragraph"
          lines:
            - number: 6
              text: "This holds x."
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "README.md"
        line: 1
        message: "a README starts with one H1"
      """

  Scenario: A section heading with no title fails
    When I run "urn:urn-smith-tools:docs-check:operation:doc-shape" with:
      """
      path: "README.md"
      layer: "readme"
      blocks:
        - kind: "heading"
          level: 1
          title: "X"
          lines:
            - number: 1
              text: "# X"
        - kind: "paragraph"
          lines:
            - number: 3
              text: "This holds x."
        - kind: "heading"
          level: 2
          lines:
            - number: 5
              text: "##"
      """
    Then the output is "result":
      """
      - rule: "readme-shape"
        path: "README.md"
        line: 5
        message: "only \"## Contents\" and \"## Dependencies\" sections are allowed; move \"\" to a page and link it"
      """
