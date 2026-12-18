Feature: scripts-exist
  The npm scripts that a Markdown file runs and that no package.json defines
  Keeps each command in the docs runnable

  Scenario: Scripts that exist pass
    When I run "urn:urn-smith-tools:docs-check:operation:scripts-exist" with:
      """
      path: "a.md"
      lines: 
        - number: 1
          text: "Run `npm run build` and `npm test`."
        - number: 2
          text: ""
      scripts: 
        - "build"
        - "test"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A missing script fails
    When I run "urn:urn-smith-tools:docs-check:operation:scripts-exist" with:
      """
      path: "a.md"
      lines: 
        - number: 1
          text: "Run `npm run deploy`."
        - number: 2
          text: ""
      scripts: 
        - "build"
      """
    Then the output is "result":
      """
      - rule: "scripts-exist"
        path: "a.md"
        line: 1
        message: "runs the npm script `deploy`, which no package.json defines"
      """

  Scenario: A missing test script fails
    When I run "urn:urn-smith-tools:docs-check:operation:scripts-exist" with:
      """
      path: "a.md"
      lines: 
        - number: 1
          text: "Run `npm test`."
        - number: 2
          text: ""
      scripts: 
        - "build"
      """
    Then the output is "result":
      """
      - rule: "scripts-exist"
        path: "a.md"
        line: 1
        message: "runs the npm script `test`, which no package.json defines"
      """

  Scenario: Run-script counts too
    When I run "urn:urn-smith-tools:docs-check:operation:scripts-exist" with:
      """
      path: "a.md"
      lines: 
        - number: 1
          text: "npm run-script lint:docs"
        - number: 2
          text: ""
      scripts: []
      """
    Then the output is "result":
      """
      - rule: "scripts-exist"
        path: "a.md"
        line: 1
        message: "runs the npm script `lint:docs`, which no package.json defines"
      """

  Scenario: Each script on a line is checked
    When I run "urn:urn-smith-tools:docs-check:operation:scripts-exist" with:
      """
      path: "a.md"
      lines: 
        - number: 1
          text: "npm run a && npm run b"
        - number: 2
          text: ""
      scripts: 
        - "a"
      """
    Then the output is "result":
      """
      - rule: "scripts-exist"
        path: "a.md"
        line: 1
        message: "runs the npm script `b`, which no package.json defines"
      """

  Scenario: Fenced commands are checked
    When I run "urn:urn-smith-tools:docs-check:operation:scripts-exist" with:
      """
      path: "a.md"
      lines: 
        - number: 4
          text: ""
        - number: 2
          text: "npm run x"
      scripts: []
      """
    Then the output is "result":
      """
      - rule: "scripts-exist"
        path: "a.md"
        line: 2
        message: "runs the npm script `x`, which no package.json defines"
      """

  Scenario: Other npm commands are not scripts
    When I run "urn:urn-smith-tools:docs-check:operation:scripts-exist" with:
      """
      path: "a.md"
      lines: 
        - number: 1
          text: "npm install and npm ci and npm testing"
        - number: 2
          text: ""
      scripts: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Script names keep colons, dots and hyphens
    When I run "urn:urn-smith-tools:docs-check:operation:scripts-exist" with:
      """
      path: "a.md"
      lines: 
        - number: 1
          text: "npm run lint:prose.all-x"
        - number: 2
          text: ""
      scripts: 
        - "lint:prose.all-x"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A word that ends in npm is not npm
    When I run "urn:urn-smith-tools:docs-check:operation:scripts-exist" with:
      """
      path: "a.md"
      lines: 
        - number: 1
          text: "pnpm run x"
        - number: 2
          text: ""
      scripts: []
      """
    Then the output is "result":
      """
      []
      """
