Feature: readme-children
  The READMEs that do not link each file and each folder with a README under them
  Keeps each file and folder findable from the README above it

  Scenario: A README that links each file passes
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - "README.md"
        - "a.ts"
      entries: 
        - path: "a.ts"
      folders: []
      sites: []
      links: 
        - doc: "README.md"
          targets: 
            - "a.ts"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A README that misses a file fails
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - "README.md"
        - "a.ts"
        - "b.ts"
      entries: 
        - path: "a.ts"
        - path: "b.ts"
      folders: []
      sites: []
      links: 
        - doc: "README.md"
          targets: 
            - "a.ts"
      """
    Then the output is "result":
      """
      - rule: "readme-lists-children"
        path: "README.md"
        message: "## Contents does not link `b.ts`"
      """

  Scenario: A file under a folder with no README falls to the README above
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - "README.md"
        - "a.ts"
        - "lib/b.ts"
      entries: 
        - path: "a.ts"
        - path: "lib/b.ts"
      folders: []
      sites: []
      links: 
        - doc: "README.md"
          targets: 
            - "a.ts"
      """
    Then the output is "result":
      """
      - rule: "readme-lists-children"
        path: "README.md"
        message: "## Contents does not link `lib/b.ts`"
      """

  Scenario: A nearer README owns the files under it
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - "README.md"
        - "lib/README.md"
        - "lib/a.ts"
        - "lib/b.ts"
      entries: 
        - path: "lib/a.ts"
        - path: "lib/b.ts"
      folders: 
        - "lib"
      sites: []
      links: 
        - doc: "README.md"
          targets: 
            - "lib"
        - doc: "lib/README.md"
          targets: 
            - "lib/a.ts"
      """
    Then the output is "result":
      """
      - rule: "readme-lists-children"
        path: "lib/README.md"
        message: "## Contents does not link `b.ts`"
      """

  Scenario: A folder with a README must be listed
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - "README.md"
        - "a.ts"
        - "lib/README.md"
        - "lib/b.ts"
      entries: 
        - path: "a.ts"
        - path: "lib/b.ts"
      folders: 
        - "lib"
      sites: []
      links: 
        - doc: "README.md"
          targets: 
            - "a.ts"
        - doc: "lib/README.md"
          targets: 
            - "lib/b.ts"
      """
    Then the output is "result":
      """
      - rule: "readme-lists-children"
        path: "README.md"
        message: "## Contents does not link `lib/`"
      """

  Scenario: A link to the README of a folder lists the folder
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - "README.md"
        - "a.ts"
        - "lib/README.md"
        - "lib/b.ts"
      entries: 
        - path: "a.ts"
        - path: "lib/b.ts"
      folders: 
        - "lib"
      sites: []
      links: 
        - doc: "README.md"
          targets: 
            - "a.ts"
            - "lib/README.md"
        - doc: "lib/README.md"
          targets: 
            - "lib/b.ts"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A deep folder with a README falls to the nearest README above
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - "README.md"
        - "a/README.md"
        - "a/b/c/README.md"
        - "a/b/c/y.ts"
        - "a/x.ts"
      entries: 
        - path: "a/b/c/y.ts"
        - path: "a/x.ts"
      folders: 
        - "a"
        - "a/b/c"
      sites: []
      links: 
        - doc: "README.md"
          targets: 
            - "a"
        - doc: "a/README.md"
          targets: 
            - "a/x.ts"
        - doc: "a/b/c/README.md"
          targets: 
            - "a/b/c/y.ts"
      """
    Then the output is "result":
      """
      - rule: "readme-lists-children"
        path: "a/README.md"
        message: "## Contents does not link `b/c/`"
      """

  Scenario: A file with no README above it is not checked
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - "a.ts"
        - "lib/README.md"
        - "lib/b.ts"
      entries: 
        - path: "a.ts"
        - path: "lib/b.ts"
      folders: 
        - "lib"
      sites: []
      links: 
        - doc: "lib/README.md"
          targets: 
            - "lib/b.ts"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An unlisted file need not be listed
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - ".keep"
        - "README.md"
        - "a.ts"
      entries: 
        - path: "a.ts"
      folders: []
      sites: []
      links: 
        - doc: "README.md"
          targets: 
            - "a.ts"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An unlisted folder with a README need not be listed
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - "README.md"
        - "a.ts"
        - "gen/README.md"
        - "gen/b.ts"
      entries: 
        - path: "a.ts"
      folders: []
      sites: []
      links: 
        - doc: "README.md"
          targets: 
            - "a.ts"
        - doc: "gen/README.md"
          targets: 
            - "gen/b.ts"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A page of a docs site need not be listed
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - "README.md"
        - "site/README.md"
        - "site/index.md"
        - "site/page.md"
      entries: []
      folders: 
        - "site"
      sites: 
        - "site"
      links: 
        - doc: "README.md"
          targets: 
            - "site"
        - doc: "site/README.md"
          targets: 
            - "site/index.md"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A docs site README must link its index
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - "README.md"
        - "site/README.md"
        - "site/a.ts"
        - "site/index.md"
      entries: 
        - path: "site/a.ts"
      folders: 
        - "site"
      sites: 
        - "site"
      links: 
        - doc: "README.md"
          targets: 
            - "site"
        - doc: "site/README.md"
          targets: 
            - "site/a.ts"
      """
    Then the output is "result":
      """
      - rule: "readme-lists-children"
        path: "site/README.md"
        message: "## Contents does not link `index.md`"
      """

  Scenario: A link to the root of a copy lists each file in it
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - "README.md"
        - "skills/x/a.md"
        - "skills/x/b/c.md"
      entries: 
        - path: "skills/x/a.md"
          root: "skills/x"
        - path: "skills/x/b/c.md"
          root: "skills/x"
      folders: []
      sites: []
      links: 
        - doc: "README.md"
          targets: 
            - "skills/x"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A copy that is not linked is named once by its root
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - "README.md"
        - "a.ts"
        - "skills/x/a.md"
        - "skills/x/b/c.md"
      entries: 
        - path: "a.ts"
        - path: "skills/x/a.md"
          root: "skills/x"
        - path: "skills/x/b/c.md"
          root: "skills/x"
      folders: []
      sites: []
      links: 
        - doc: "README.md"
          targets: 
            - "a.ts"
      """
    Then the output is "result":
      """
      - rule: "readme-lists-children"
        path: "README.md"
        message: "## Contents does not link `skills/x/`"
      """

  Scenario: A copy under its own README is named by its root
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - "README.md"
        - "skills/README.md"
        - "skills/x/a.md"
        - "skills/y/a.md"
      entries: 
        - path: "skills/x/a.md"
          root: "skills/x"
        - path: "skills/y/a.md"
          root: "skills/y"
      folders: 
        - "skills"
      sites: []
      links: 
        - doc: "README.md"
          targets: 
            - "skills"
        - doc: "skills/README.md"
          targets: 
            - "skills/y"
      """
    Then the output is "result":
      """
      - rule: "readme-lists-children"
        path: "skills/README.md"
        message: "## Contents does not link `x/`"
      """

  Scenario: A copy above its README is named by a path up
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - "README.md"
        - "skills/README.md"
        - "skills/x/sub/README.md"
        - "skills/x/sub/a.md"
      entries: 
        - path: "skills/x/sub/a.md"
          root: "skills/x"
      folders: 
        - "skills"
        - "skills/x/sub"
      sites: []
      links: 
        - doc: "README.md"
          targets: 
            - "skills"
        - doc: "skills/README.md"
          targets: 
            - "skills/x/sub"
        - doc: "skills/x/sub/README.md"
          targets: []
      """
    Then the output is "result":
      """
      - rule: "readme-lists-children"
        path: "skills/x/sub/README.md"
        message: "## Contents does not link `../`"
      """

  Scenario: A file inside a copy that is linked on its own passes
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - "README.md"
        - "skills/x/a.md"
      entries: 
        - path: "skills/x/a.md"
          root: "skills/x"
      folders: []
      sites: []
      links: 
        - doc: "README.md"
          targets: 
            - "skills/x/a.md"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Each README with problems fails once, in order
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files: 
        - "README.md"
        - "c.ts"
        - "z/README.md"
        - "z/a.ts"
        - "z/b.ts"
      entries: 
        - path: "c.ts"
        - path: "z/a.ts"
        - path: "z/b.ts"
      folders: 
        - "z"
      sites: []
      links: 
        - doc: "README.md"
          targets: 
            - "z"
        - doc: "z/README.md"
          targets: []
      """
    Then the output is "result":
      """
      - rule: "readme-lists-children"
        path: "README.md"
        message: "## Contents does not link `c.ts`"
      - rule: "readme-lists-children"
        path: "z/README.md"
        message: "## Contents does not link `a.ts`, `b.ts`"
      """

  Scenario: A docs site with no README or with no index has nothing to link
    When I run "urn:urn-smith-tools:docs-check:operation:readme-children" with:
      """
      files:
        - "README.md"
        - "site/README.md"
        - "other/index.md"
      entries: []
      folders: []
      sites:
        - "site"
        - "other"
      links:
        - doc: "README.md"
          targets: []
        - doc: "site/README.md"
          targets: []
      """
    Then the output is "result":
      """
      []
      """
