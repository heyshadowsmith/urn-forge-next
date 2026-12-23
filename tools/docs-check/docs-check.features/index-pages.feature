Feature: index-pages
  The folders of a docs site with no index, or with an index that does not link each page
  Keeps each page of a docs site findable from an index

  Scenario: An index that links each page passes
    When I run "urn:urn-smith-tools:docs-check:operation:index-pages" with:
      """
      folders: 
        - dir: "docs"
          site: "docs"
          pages: 
            - "docs/a.md"
          children: []
          has-index: true
          targets: 
            - "docs/a.md"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An index that misses a page fails
    When I run "urn:urn-smith-tools:docs-check:operation:index-pages" with:
      """
      folders: 
        - dir: "docs"
          site: "docs"
          pages: 
            - "docs/a.md"
            - "docs/b.md"
            - "docs/c.md"
          children: []
          has-index: true
          targets: 
            - "docs/a.md"
      """
    Then the output is "result":
      """
      - rule: "index-lists-pages"
        path: "docs/index.md"
        message: "does not link `b.md`, `c.md`"
      """

  Scenario: A site with no index fails
    When I run "urn:urn-smith-tools:docs-check:operation:index-pages" with:
      """
      folders: 
        - dir: "docs"
          site: "docs"
          pages: 
            - "docs/a.md"
          children: []
          has-index: false
          targets: []
      """
    Then the output is "result":
      """
      - rule: "index-lists-pages"
        path: "docs/index.md"
        message: "`docs` holds pages, so it needs an index.md that links each one"
      """

  Scenario: An empty site still needs an index
    When I run "urn:urn-smith-tools:docs-check:operation:index-pages" with:
      """
      folders: 
        - dir: "docs"
          site: "docs"
          pages: []
          children: []
          has-index: false
          targets: []
      """
    Then the output is "result":
      """
      - rule: "index-lists-pages"
        path: "docs/index.md"
        message: "`docs` holds pages, so it needs an index.md that links each one"
      """

  Scenario: A folder of a site with pages needs an index
    When I run "urn:urn-smith-tools:docs-check:operation:index-pages" with:
      """
      folders: 
        - dir: "docs"
          site: "docs"
          pages: []
          children: []
          has-index: true
          targets: 
            - "docs/guide"
        - dir: "docs/guide"
          site: "docs"
          pages: 
            - "docs/guide/a.md"
          children: []
          has-index: false
          targets: []
      """
    Then the output is "result":
      """
      - rule: "index-lists-pages"
        path: "docs/guide/index.md"
        message: "`docs/guide` holds pages, so it needs an index.md that links each one"
      """

  Scenario: A folder with no pages needs no index
    When I run "urn:urn-smith-tools:docs-check:operation:index-pages" with:
      """
      folders: 
        - dir: "docs"
          site: "docs"
          pages: []
          children: []
          has-index: true
          targets: []
        - dir: "docs/img"
          site: "docs"
          pages: []
          children: []
          has-index: false
          targets: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A child folder with an index must be linked
    When I run "urn:urn-smith-tools:docs-check:operation:index-pages" with:
      """
      folders: 
        - dir: "docs"
          site: "docs"
          pages: []
          children: 
            - "docs/guide"
          has-index: true
          targets: []
        - dir: "docs/guide"
          site: "docs"
          pages: 
            - "docs/guide/a.md"
          children: []
          has-index: true
          targets: 
            - "docs/guide/a.md"
      """
    Then the output is "result":
      """
      - rule: "index-lists-pages"
        path: "docs/index.md"
        message: "does not link `guide/index.md`"
      """

  Scenario: A link to a child folder lists its index
    When I run "urn:urn-smith-tools:docs-check:operation:index-pages" with:
      """
      folders: 
        - dir: "docs"
          site: "docs"
          pages: []
          children: 
            - "docs/guide"
          has-index: true
          targets: 
            - "docs/guide"
        - dir: "docs/guide"
          site: "docs"
          pages: 
            - "docs/guide/a.md"
          children: []
          has-index: true
          targets: 
            - "docs/guide/a.md"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A link to the index of a child lists it
    When I run "urn:urn-smith-tools:docs-check:operation:index-pages" with:
      """
      folders: 
        - dir: "docs"
          site: "docs"
          pages: []
          children: 
            - "docs/guide"
          has-index: true
          targets: 
            - "docs/guide/index.md"
        - dir: "docs/guide"
          site: "docs"
          pages: 
            - "docs/guide/a.md"
          children: []
          has-index: true
          targets: 
            - "docs/guide/a.md"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A link to the folder itself does not list its pages
    When I run "urn:urn-smith-tools:docs-check:operation:index-pages" with:
      """
      folders: 
        - dir: "docs"
          site: "docs"
          pages: 
            - "docs/b.md"
          children: []
          has-index: true
          targets: 
            - "docs"
      """
    Then the output is "result":
      """
      - rule: "index-lists-pages"
        path: "docs/index.md"
        message: "does not link `b.md`"
      """

  Scenario: A link to a page with no extension lists it
    When I run "urn:urn-smith-tools:docs-check:operation:index-pages" with:
      """
      folders: 
        - dir: "docs"
          site: "docs"
          pages: 
            - "docs/a.md"
          children: []
          has-index: true
          targets: 
            - "docs/a.md"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: The README and the index are not pages
    When I run "urn:urn-smith-tools:docs-check:operation:index-pages" with:
      """
      folders: 
        - dir: "docs"
          site: "docs"
          pages: []
          children: []
          has-index: true
          targets: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An optional folder of a site is skipped
    When I run "urn:urn-smith-tools:docs-check:operation:index-pages" with:
      """
      folders: 
        - dir: "docs"
          site: "docs"
          pages: []
          children: []
          has-index: true
          targets: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An unlisted folder of a site is skipped
    When I run "urn:urn-smith-tools:docs-check:operation:index-pages" with:
      """
      folders: 
        - dir: "docs"
          site: "docs"
          pages: []
          children: []
          has-index: true
          targets: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Each site is checked
    When I run "urn:urn-smith-tools:docs-check:operation:index-pages" with:
      """
      folders: 
        - dir: "docs"
          site: "docs"
          pages: 
            - "docs/a.md"
          children: []
          has-index: false
          targets: []
        - dir: "help"
          site: "help"
          pages: 
            - "help/b.md"
          children: []
          has-index: true
          targets: []
      """
    Then the output is "result":
      """
      - rule: "index-lists-pages"
        path: "docs/index.md"
        message: "`docs` holds pages, so it needs an index.md that links each one"
      - rule: "index-lists-pages"
        path: "help/index.md"
        message: "does not link `b.md`"
      """

  Scenario: No sites give no failures
    When I run "urn:urn-smith-tools:docs-check:operation:index-pages" with:
      """
      folders: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A folder with only child folders needs an index
    When I run "urn:urn-smith-tools:docs-check:operation:index-pages" with:
      """
      folders:
        - dir: "docs/guide"
          site: "docs"
          pages: []
          children:
            - "docs/guide/a"
          has-index: false
          targets: []
      """
    Then the output is "result":
      """
      - rule: "index-lists-pages"
        path: "docs/guide/index.md"
        message: "`docs/guide` holds pages, so it needs an index.md that links each one"
      """
