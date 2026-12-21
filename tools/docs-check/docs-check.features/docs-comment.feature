Feature: docs-comment
  The comment that docs-check writes on a pull request, with its verdict and its problems grouped by rule
  Tells the author which docs to fix and how

  Scenario: No problems says ok
    When I run "urn:urn-smith-tools:docs-check:operation:docs-comment" with:
      """
      mode: "enforce"
      failures: []
      """
    Then the output is "result":
      """
      "<!-- docs-check -->\n**Docs: `ok`.** Every fact has one home and every reference resolves.\n"
      """

  Scenario: Shadow mode adds a note
    When I run "urn:urn-smith-tools:docs-check:operation:docs-comment" with:
      """
      mode: "shadow"
      failures: []
      """
    Then the output is "result":
      """
      "<!-- docs-check -->\n**Docs: `ok`.** Every fact has one home and every reference resolves.\n\n> [!NOTE]\n> Shadow mode: these problems are reported but not enforced.\n"
      """

  Scenario: One problem is one problem
    When I run "urn:urn-smith-tools:docs-check:operation:docs-comment" with:
      """
      mode: "enforce"
      failures: 
        - rule: "links-resolve"
          path: "a.md"
          line: 3
          message: "links to `b.md`, which does not exist."
      """
    Then the output is "result":
      """
      "<!-- docs-check -->\n**Docs: `1 problem`.** Run the `knowledge-manager` agent to close them.\n\n**Broken links** (`links-resolve`)\n\n- `a.md:3` links to `b.md`, which does not exist.\n"
      """

  Scenario: Problems are grouped by rule in the order they first appear
    When I run "urn:urn-smith-tools:docs-check:operation:docs-comment" with:
      """
      mode: "shadow"
      failures: 
        - rule: "drift"
          path: "src/a.ts"
          message: "changed, and no doc did."
        - rule: "links-resolve"
          path: "a.md"
          line: 2
          message: "links to `x`."
        - rule: "drift"
          path: "src/b.ts"
          message: "changed too."
        - rule: "readme-required"
          path: "tools/x"
          message: "has no README."
      """
    Then the output is "result":
      """
      "<!-- docs-check -->\n**Docs: `4 problems`.** Run the `knowledge-manager` agent to close them.\n\n> [!NOTE]\n> Shadow mode: these problems are reported but not enforced.\n\n**Changes without a doc update** (`drift`)\n\n- `src/a.ts` changed, and no doc did.\n- `src/b.ts` changed too.\n\n**Broken links** (`links-resolve`)\n\n- `a.md:2` links to `x`.\n\n**Folders without a README** (`readme-required`)\n\n- `tools/x` has no README.\n"
      """

  Scenario: Every rule has its title
    When I run "urn:urn-smith-tools:docs-check:operation:docs-comment" with:
      """
      mode: "enforce"
      failures: 
        - rule: "readme-required"
          path: "p"
          message: "m"
        - rule: "readme-lists-children"
          path: "p"
          message: "m"
        - rule: "index-lists-pages"
          path: "p"
          message: "m"
        - rule: "agents-imports-only"
          path: "p"
          message: "m"
        - rule: "readme-shape"
          path: "p"
          message: "m"
        - rule: "index-shape"
          path: "p"
          message: "m"
        - rule: "page-summary"
          path: "p"
          message: "m"
        - rule: "decision-shape"
          path: "p"
          message: "m"
        - rule: "vendored-dropped"
          path: "p"
          message: "m"
        - rule: "no-duplicates"
          path: "p"
          message: "m"
        - rule: "links-resolve"
          path: "p"
          message: "m"
        - rule: "paths-exist"
          path: "p"
          message: "m"
        - rule: "scripts-exist"
          path: "p"
          message: "m"
        - rule: "drift"
          path: "p"
          message: "m"
        - rule: "decision-needed"
          path: "p"
          message: "m"
      """
    Then the output is "result":
      """
      "<!-- docs-check -->\n**Docs: `15 problems`.** Run the `knowledge-manager` agent to close them.\n\n**Folders without a README** (`readme-required`)\n\n- `p` m\n\n**READMEs that miss what is in their folder** (`readme-lists-children`)\n\n- `p` m\n\n**Indexes that miss pages** (`index-lists-pages`)\n\n- `p` m\n\n**AGENTS.md** (`agents-imports-only`)\n\n- `p` m\n\n**READMEs that hold more than a purpose and lists** (`readme-shape`)\n\n- `p` m\n\n**Indexes that hold more than a purpose and lists** (`index-shape`)\n\n- `p` m\n\n**Pages without a one-sentence summary** (`page-summary`)\n\n- `p` m\n\n**Decision records in the wrong shape** (`decision-shape`)\n\n- `p` m\n\n**Dropped files that came back in a copied skill** (`vendored-dropped`)\n\n- `p` m\n\n**Facts written in two places** (`no-duplicates`)\n\n- `p` m\n\n**Broken links** (`links-resolve`)\n\n- `p` m\n\n**Paths that do not exist** (`paths-exist`)\n\n- `p` m\n\n**npm scripts that do not exist** (`scripts-exist`)\n\n- `p` m\n\n**Changes without a doc update** (`drift`)\n\n- `p` m\n\n**Changes without a decision record** (`decision-needed`)\n\n- `p` m\n"
      """

  Scenario: A problem on line 0 shows the line
    When I run "urn:urn-smith-tools:docs-check:operation:docs-comment" with:
      """
      mode: "enforce"
      failures: 
        - rule: "paths-exist"
          path: "a.md"
          line: 0
          message: "names `x`."
      """
    Then the output is "result":
      """
      "<!-- docs-check -->\n**Docs: `1 problem`.** Run the `knowledge-manager` agent to close them.\n\n**Paths that do not exist** (`paths-exist`)\n\n- `a.md:0` names `x`.\n"
      """
