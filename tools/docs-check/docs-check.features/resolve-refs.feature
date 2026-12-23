Feature: resolve-refs
  Where each link of the docs leads, and which path each code span names
  Resolves each reference of the docs in one place

  Scenario: A relative link resolves next to the doc
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: 
        - doc: "notes/a.md"
          target: "../tool/main.ts"
        - doc: "tool/README.md"
          target: "main.ts"
        - doc: "README.md"
          target: "tool/"
      paths: []
      """
    Then the output is "result":
      """
      links: 
        - doc: "notes/a.md"
          target: "../tool/main.ts"
          resolved: "tool/main.ts"
          on-github: false
        - doc: "tool/README.md"
          target: "main.ts"
          resolved: "tool/main.ts"
          on-github: false
        - doc: "README.md"
          target: "tool/"
          resolved: "tool"
          on-github: false
      paths: []
      """

  Scenario: A link loses its anchor and its query
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: 
        - doc: "README.md"
          target: "rules.yml#L1"
        - doc: "README.md"
          target: "rules.yml?x=1"
        - doc: "README.md"
          target: "#top"
      paths: []
      """
    Then the output is "result":
      """
      links: 
        - doc: "README.md"
          target: "rules.yml#L1"
          resolved: "rules.yml"
          on-github: false
        - doc: "README.md"
          target: "rules.yml?x=1"
          resolved: "rules.yml"
          on-github: false
        - doc: "README.md"
          target: "#top"
          on-github: false
      paths: []
      """

  Scenario: A link with a scheme names no path
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: 
        - doc: "README.md"
          target: "https://x.y/a"
        - doc: "README.md"
          target: "mailto:a@b.c"
        - doc: "README.md"
          target: "HTTP://X"
      paths: []
      """
    Then the output is "result":
      """
      links: 
        - doc: "README.md"
          target: "https://x.y/a"
          on-github: false
        - doc: "README.md"
          target: "mailto:a@b.c"
          on-github: false
        - doc: "README.md"
          target: "HTTP://X"
          on-github: false
      paths: []
      """

  Scenario: A link to the repository on GitHub names its path
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: 
        - doc: "README.md"
          target: "https://github.com/o/r/blob/main/rules.yml#L1"
        - doc: "README.md"
          target: "https://github.com/o/r/tree/main/tool/"
        - doc: "README.md"
          target: "https://github.com/o/r/blob/main/gone.yml?plain=1"
        - doc: "README.md"
          target: "https://github.com/o/r/tree/main"
        - doc: "README.md"
          target: "https://github.com/o/r"
        - doc: "README.md"
          target: "https://github.com/o/r/issues/1"
        - doc: "README.md"
          target: "https://github.com/o/other/blob/main/x"
      paths: []
      """
    Then the output is "result":
      """
      links: 
        - doc: "README.md"
          target: "https://github.com/o/r/blob/main/rules.yml#L1"
          resolved: "rules.yml"
          on-github: true
        - doc: "README.md"
          target: "https://github.com/o/r/tree/main/tool/"
          resolved: "tool"
          on-github: true
        - doc: "README.md"
          target: "https://github.com/o/r/blob/main/gone.yml?plain=1"
          resolved: "gone.yml"
          on-github: true
        - doc: "README.md"
          target: "https://github.com/o/r/tree/main"
          resolved: ""
          on-github: true
        - doc: "README.md"
          target: "https://github.com/o/r"
          on-github: false
        - doc: "README.md"
          target: "https://github.com/o/r/issues/1"
          on-github: false
        - doc: "README.md"
          target: "https://github.com/o/other/blob/main/x"
          on-github: false
      paths: []
      """

  Scenario: Without a repository URL a GitHub link names no path
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      links: 
        - doc: "README.md"
          target: "https://github.com/o/r/blob/main/rules.yml"
      paths: []
      """
    Then the output is "result":
      """
      links: 
        - doc: "README.md"
          target: "https://github.com/o/r/blob/main/rules.yml"
          on-github: false
      paths: []
      """

  Scenario: A site page finds a page with no extension and a folder index
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: 
        - doc: "docs/guide.md"
          target: "api/calls"
        - doc: "docs/guide.md"
          target: "api/"
        - doc: "docs/guide.md"
          target: "help"
        - doc: "docs/guide.md"
          target: "gone"
        - doc: "docs/api/calls.md"
          target: "../guide"
      paths: []
      """
    Then the output is "result":
      """
      links: 
        - doc: "docs/guide.md"
          target: "api/calls"
          resolved: "docs/api/calls.md"
          on-github: false
        - doc: "docs/guide.md"
          target: "api/"
          resolved: "docs/api"
          on-github: false
        - doc: "docs/guide.md"
          target: "help"
          resolved: "docs/help"
          on-github: false
        - doc: "docs/guide.md"
          target: "gone"
          resolved: "docs/gone"
          on-github: false
        - doc: "docs/api/calls.md"
          target: "../guide"
          resolved: "docs/guide.md"
          on-github: false
      paths: []
      """

  Scenario: A root link in a site starts at the site
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: 
        - doc: "docs/api/calls.md"
          target: "/guide"
        - doc: "docs/api/calls.md"
          target: "/"
        - doc: "docs/api/calls.md"
          target: "/api/calls.md"
      paths: []
      """
    Then the output is "result":
      """
      links: 
        - doc: "docs/api/calls.md"
          target: "/guide"
          resolved: "docs/guide.md"
          on-github: false
        - doc: "docs/api/calls.md"
          target: "/"
          resolved: "docs"
          on-github: false
        - doc: "docs/api/calls.md"
          target: "/api/calls.md"
          resolved: "docs/api/calls.md"
          on-github: false
      paths: []
      """

  Scenario: A root link outside a site starts at the repository
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: 
        - doc: "notes/a.md"
          target: "/tool/main.ts"
        - doc: "notes/a.md"
          target: "/notes"
      paths: []
      """
    Then the output is "result":
      """
      links: 
        - doc: "notes/a.md"
          target: "/tool/main.ts"
          resolved: "tool/main.ts"
          on-github: false
        - doc: "notes/a.md"
          target: "/notes"
          resolved: "notes"
          on-github: false
      paths: []
      """

  Scenario: A link outside a site finds no extension
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: 
        - doc: "notes/a.md"
          target: "../docs/guide"
        - doc: "notes/a.md"
          target: "a"
      paths: []
      """
    Then the output is "result":
      """
      links: 
        - doc: "notes/a.md"
          target: "../docs/guide"
          resolved: "docs/guide"
          on-github: false
        - doc: "notes/a.md"
          target: "a"
          resolved: "notes/a"
          on-github: false
      paths: []
      """

  Scenario: A link that climbs out of the repository keeps its dots
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: 
        - doc: "notes/a.md"
          target: "../../x.md"
        - doc: "README.md"
          target: "../x"
      paths: []
      """
    Then the output is "result":
      """
      links: 
        - doc: "notes/a.md"
          target: "../../x.md"
          resolved: "../x.md"
          on-github: false
        - doc: "README.md"
          target: "../x"
          resolved: "../x"
          on-github: false
      paths: []
      """

  Scenario: Dots and doubled slashes inside a link fold away
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: 
        - doc: "notes/a.md"
          target: "./.././tool//sub/../main.ts"
        - doc: "README.md"
          target: "./"
        - doc: "README.md"
          target: "."
        - doc: "notes/a.md"
          target: ".."
      paths: []
      """
    Then the output is "result":
      """
      links: 
        - doc: "notes/a.md"
          target: "./.././tool//sub/../main.ts"
          resolved: "tool/main.ts"
          on-github: false
        - doc: "README.md"
          target: "./"
          resolved: ""
          on-github: false
        - doc: "README.md"
          target: "."
          resolved: ""
          on-github: false
        - doc: "notes/a.md"
          target: ".."
          resolved: ""
          on-github: false
      paths: []
      """

  Scenario: A link with a doubled leading slash stays absolute
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: 
        - doc: "README.md"
          target: "//x"
        - doc: "docs/guide.md"
          target: "//../guide"
        - doc: "README.md"
          target: "//../x"
        - doc: "README.md"
          target: "//"
      paths: []
      """
    Then the output is "result":
      """
      links: 
        - doc: "README.md"
          target: "//x"
          resolved: "/x"
          on-github: false
        - doc: "docs/guide.md"
          target: "//../guide"
          resolved: "guide"
          on-github: false
        - doc: "README.md"
          target: "//../x"
          resolved: "/x"
          on-github: false
        - doc: "README.md"
          target: "//"
          resolved: ""
          on-github: false
      paths: []
      """

  Scenario: Dots after a climb fold into the climb
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: 
        - doc: "README.md"
          target: "../a/../b"
        - doc: "notes/a.md"
          target: "../../a/b/../../c"
      paths: []
      """
    Then the output is "result":
      """
      links: 
        - doc: "README.md"
          target: "../a/../b"
          resolved: "../b"
          on-github: false
        - doc: "notes/a.md"
          target: "../../a/b/../../c"
          resolved: "../c"
          on-github: false
      paths: []
      """

  Scenario: The nearest of two nested sites wins
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
        - "docs/inner"
      repo-url: "https://github.com/o/r"
      links: 
        - doc: "docs/inner/deep/page.md"
          target: "/deep/page"
        - doc: "docs/guide.md"
          target: "/inner"
      paths: []
      """
    Then the output is "result":
      """
      links: 
        - doc: "docs/inner/deep/page.md"
          target: "/deep/page"
          resolved: "docs/inner/deep/page.md"
          on-github: false
        - doc: "docs/guide.md"
          target: "/inner"
          resolved: "docs/inner"
          on-github: false
      paths: []
      """

  Scenario: A path next to the doc or from the root is found
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: []
      paths: 
        - doc: "tool/README.md"
          target: "main.ts"
          output: false
          glob-found: false
        - doc: "notes/a.md"
          target: "tool/main.ts"
          output: false
          glob-found: false
        - doc: "notes/a.md"
          target: "./tool/sub/"
          output: false
          glob-found: false
        - doc: "notes/a.md"
          target: "/rules.yml"
          output: false
          glob-found: false
      """
    Then the output is "result":
      """
      links: []
      paths: 
        - doc: "tool/README.md"
          target: "main.ts"
          checked: true
          found: true
          resolved: "tool/main.ts"
        - doc: "notes/a.md"
          target: "tool/main.ts"
          checked: true
          found: true
          resolved: "tool/main.ts"
        - doc: "notes/a.md"
          target: "./tool/sub/"
          checked: true
          found: true
          resolved: "tool/sub"
        - doc: "notes/a.md"
          target: "/rules.yml"
          checked: true
          found: true
          resolved: "rules.yml"
      """

  Scenario: A file named by its name alone is found anywhere
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: []
      paths: 
        - doc: "notes/a.md"
          target: "deep.ts"
          output: false
          glob-found: false
        - doc: "notes/a.md"
          target: "gone.ts"
          output: false
          glob-found: false
      """
    Then the output is "result":
      """
      links: []
      paths: 
        - doc: "notes/a.md"
          target: "deep.ts"
          checked: true
          found: true
          resolved: "tool/sub/deep.ts"
        - doc: "notes/a.md"
          target: "gone.ts"
          checked: true
          found: false
      """

  Scenario: A path that does not exist is not found
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: []
      paths: 
        - doc: "notes/a.md"
          target: "tool/gone.ts"
          output: false
          glob-found: false
        - doc: "notes/a.md"
          target: "gone/"
          output: false
          glob-found: false
        - doc: "notes/a.md"
          target: "tool/sub/gone"
          output: false
          glob-found: false
      """
    Then the output is "result":
      """
      links: []
      paths: 
        - doc: "notes/a.md"
          target: "tool/gone.ts"
          checked: true
          found: false
        - doc: "notes/a.md"
          target: "gone/"
          checked: true
          found: false
        - doc: "notes/a.md"
          target: "tool/sub/gone"
          checked: true
          found: false
      """

  Scenario: A span with a slash names a path only when its first folder exists
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: []
      paths: 
        - doc: "notes/a.md"
          target: "origin/main"
          output: false
          glob-found: false
        - doc: "notes/a.md"
          target: "tool/x"
          output: false
          glob-found: false
        - doc: "docs/guide.md"
          target: "api/x"
          output: false
          glob-found: false
        - doc: "notes/a.md"
          target: "a.md/x"
          output: false
          glob-found: false
      """
    Then the output is "result":
      """
      links: []
      paths: 
        - doc: "notes/a.md"
          target: "origin/main"
          checked: false
          found: false
        - doc: "notes/a.md"
          target: "tool/x"
          checked: true
          found: false
        - doc: "docs/guide.md"
          target: "api/x"
          checked: true
          found: false
        - doc: "notes/a.md"
          target: "a.md/x"
          checked: true
          found: false
      """

  Scenario: A span with no slash and no file extension is not a path
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: []
      paths: 
        - doc: "notes/a.md"
          target: "main"
          output: false
          glob-found: false
        - doc: "notes/a.md"
          target: "v1.2"
          output: false
          glob-found: false
      """
    Then the output is "result":
      """
      links: []
      paths: 
        - doc: "notes/a.md"
          target: "main"
          checked: false
          found: false
        - doc: "notes/a.md"
          target: "v1.2"
          checked: false
          found: false
      """

  Scenario: A file that a tool writes counts as found
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: []
      paths: 
        - doc: "notes/a.md"
          target: "out/report.json"
          output: true
          glob-found: false
        - doc: "notes/a.md"
          target: "./out/report.json"
          output: true
          glob-found: false
      """
    Then the output is "result":
      """
      links: []
      paths: 
        - doc: "notes/a.md"
          target: "out/report.json"
          checked: true
          found: true
        - doc: "notes/a.md"
          target: "./out/report.json"
          checked: true
          found: true
      """

  Scenario: A glob is found when it matches a file or a folder
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: []
      paths: 
        - doc: "notes/a.md"
          target: "tool/*.ts"
          output: false
          glob-found: true
        - doc: "notes/a.md"
          target: "tool/s*"
          output: false
          glob-found: true
        - doc: "notes/a.md"
          target: "*.zip"
          output: false
          glob-found: false
        - doc: "README.md"
          target: "tool/*/deep.ts"
          output: false
          glob-found: true
      """
    Then the output is "result":
      """
      links: []
      paths: 
        - doc: "notes/a.md"
          target: "tool/*.ts"
          checked: true
          found: true
        - doc: "notes/a.md"
          target: "tool/s*"
          checked: true
          found: true
        - doc: "notes/a.md"
          target: "*.zip"
          checked: false
          found: false
        - doc: "README.md"
          target: "tool/*/deep.ts"
          checked: true
          found: true
      """

  Scenario: A span that is not a path is not checked
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: []
      paths: 
        - doc: "notes/a.md"
          target: "npm run x"
          output: false
          glob-found: false
        - doc: "notes/a.md"
          target: "--flag"
          output: false
          glob-found: false
        - doc: "notes/a.md"
          target: "/"
          output: false
          glob-found: false
      """
    Then the output is "result":
      """
      links: []
      paths: 
        - doc: "notes/a.md"
          target: "npm run x"
          checked: false
          found: false
        - doc: "notes/a.md"
          target: "--flag"
          checked: false
          found: false
        - doc: "notes/a.md"
          target: "/"
          checked: false
          found: false
      """

  Scenario: Links and paths keep their order
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: 
        - doc: "README.md"
          target: "rules.yml"
        - doc: "README.md"
          target: "tool/"
      paths: 
        - doc: "README.md"
          target: "rules.yml"
          output: false
          glob-found: false
        - doc: "README.md"
          target: "tool/main.ts"
          output: false
          glob-found: false
      """
    Then the output is "result":
      """
      links: 
        - doc: "README.md"
          target: "rules.yml"
          resolved: "rules.yml"
          on-github: false
        - doc: "README.md"
          target: "tool/"
          resolved: "tool"
          on-github: false
      paths: 
        - doc: "README.md"
          target: "rules.yml"
          checked: true
          found: true
          resolved: "rules.yml"
        - doc: "README.md"
          target: "tool/main.ts"
          checked: true
          found: true
          resolved: "tool/main.ts"
      """

  Scenario: No references give no results
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files: 
        - "README.md"
        - "docs/api/calls.md"
        - "docs/api/index.md"
        - "docs/guide.md"
        - "docs/help/index.md"
        - "docs/index.md"
        - "docs/inner/deep/page.md"
        - "docs/inner/index.md"
        - "notes/a.md"
        - "rules.yml"
        - "tool/README.md"
        - "tool/main.ts"
        - "tool/sub/deep.ts"
      dirs: 
        - "docs"
        - "docs/api"
        - "docs/help"
        - "docs/inner"
        - "docs/inner/deep"
        - "notes"
        - "tool"
        - "tool/sub"
      sites: 
        - "docs"
      repo-url: "https://github.com/o/r"
      links: []
      paths: []
      """
    Then the output is "result":
      """
      links: []
      paths: []
      """

  Scenario: Each climb out of the repository keeps its dots
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files:
        - "a.md"
        - "b.md"
        - "docs/index.md"
      dirs:
        - "docs"
      sites:
        - "docs"
      repo-url: "https://github.com/o/r"
      links:
        - doc: "a.md"
          target: "../../b.md"
      paths: []
      """
    Then the output is "result":
      """
      links:
        - doc: "a.md"
          target: "../../b.md"
          resolved: "../../b.md"
          on-github: false
      paths: []
      """

  Scenario: A link to another repository on GitHub names no path
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files:
        - "a.md"
        - "b.md"
        - "docs/index.md"
      dirs:
        - "docs"
      sites:
        - "docs"
      repo-url: "https://github.com/o/r"
      links:
        - doc: "a.md"
          target: "https://github.com/o/z/blob/main/b.md"
      paths: []
      """
    Then the output is "result":
      """
      links:
        - doc: "a.md"
          target: "https://github.com/o/z/blob/main/b.md"
          on-github: false
      paths: []
      """

  Scenario: A docs site at the root of the repository finds a page with no extension
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files:
        - "a.md"
        - "b.md"
        - "docs/index.md"
      dirs:
        - "docs"
      sites:
        - ""
      repo-url: "https://github.com/o/r"
      links:
        - doc: "a.md"
          target: "b"
        - doc: "docs/index.md"
          target: "/b"
      paths: []
      """
    Then the output is "result":
      """
      links:
        - doc: "a.md"
          target: "b"
          resolved: "b.md"
          on-github: false
        - doc: "docs/index.md"
          target: "/b"
          resolved: "b.md"
          on-github: false
      paths: []
      """

  Scenario: A folder named with no slash is not a path
    When I run "urn:urn-smith-tools:docs-check:operation:resolve-refs" with:
      """
      files:
        - "a.md"
        - "b.md"
        - "docs/index.md"
      dirs:
        - "docs"
      sites:
        - "docs"
      repo-url: "https://github.com/o/r"
      links: []
      paths:
        - doc: "a.md"
          target: "docs"
          output: false
          glob-found: false
      """
    Then the output is "result":
      """
      links: []
      paths:
        - doc: "a.md"
          target: "docs"
          checked: false
          found: false
      """
