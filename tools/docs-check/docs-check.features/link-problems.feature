Feature: link-problems
  The links and code spans of a doc that name a path that does not exist, and the links of a site page that leave the site
  Keeps each link and path of the docs working

  Scenario: A site page fails missing links, links out of the site and missing paths
    When I run "urn:urn-smith-tools:docs-check:operation:link-problems" with:
      """
      path: "docs/guide.md"
      in-site: true
      readme: false
      repo-url: "https://github.com/o/r"
      links: 
        - target: "gone.md"
          line: 3
          resolved: "docs/gone.md"
          exists: false
          on-github: false
          same-site: true
        - target: "https://x.y"
          line: 3
          exists: false
          on-github: false
          same-site: false
        - target: "../rules.yml"
          line: 3
          resolved: "rules.yml"
          exists: true
          on-github: false
          same-site: false
        - target: "api/"
          line: 3
          resolved: "docs/api"
          exists: true
          on-github: false
          same-site: true
      paths: 
        - target: "tool/gone.ts"
          line: 5
          checked: true
          found: false
        - target: "origin/main"
          line: 5
          checked: false
          found: false
        - target: "tool/main.ts"
          line: 5
          checked: true
          found: true
        - target: "npm test"
          line: 5
          checked: false
          found: false
      """
    Then the output is "result":
      """
      - rule: "links-resolve"
        path: "docs/guide.md"
        line: 3
        message: "links to `gone.md`, which does not exist"
      - rule: "links-resolve"
        path: "docs/guide.md"
        line: 3
        message: "links to `../rules.yml` outside the docs site, which the site cannot serve; link to it on GitHub at https://github.com/o/r/blob/main/rules.yml"
      - rule: "paths-exist"
        path: "docs/guide.md"
        line: 5
        message: "names `tool/gone.ts`, which does not exist"
      """

  Scenario: Without a repository URL the hint names no GitHub link
    When I run "urn:urn-smith-tools:docs-check:operation:link-problems" with:
      """
      path: "docs/guide.md"
      in-site: true
      readme: false
      links: 
        - target: "gone.md"
          line: 3
          resolved: "docs/gone.md"
          exists: false
          on-github: false
          same-site: true
        - target: "https://x.y"
          line: 3
          exists: false
          on-github: false
          same-site: false
        - target: "../rules.yml"
          line: 3
          resolved: "rules.yml"
          exists: true
          on-github: false
          same-site: false
        - target: "api/"
          line: 3
          resolved: "docs/api"
          exists: true
          on-github: false
          same-site: true
      paths: 
        - target: "tool/gone.ts"
          line: 5
          checked: true
          found: false
        - target: "origin/main"
          line: 5
          checked: false
          found: false
        - target: "tool/main.ts"
          line: 5
          checked: true
          found: true
        - target: "npm test"
          line: 5
          checked: false
          found: false
      """
    Then the output is "result":
      """
      - rule: "links-resolve"
        path: "docs/guide.md"
        line: 3
        message: "links to `gone.md`, which does not exist"
      - rule: "links-resolve"
        path: "docs/guide.md"
        line: 3
        message: "links to `../rules.yml` outside the docs site, which the site cannot serve; link to it on GitHub"
      - rule: "paths-exist"
        path: "docs/guide.md"
        line: 5
        message: "names `tool/gone.ts`, which does not exist"
      """

  Scenario: A README of a site may link out of the site
    When I run "urn:urn-smith-tools:docs-check:operation:link-problems" with:
      """
      path: "docs/README.md"
      in-site: true
      readme: true
      repo-url: "https://github.com/o/r"
      links: 
        - target: "../rules.yml"
          line: 3
          resolved: "rules.yml"
          exists: true
          on-github: false
          same-site: false
        - target: "../gone.md"
          line: 3
          resolved: "gone.md"
          exists: false
          on-github: false
          same-site: false
      paths: []
      """
    Then the output is "result":
      """
      - rule: "links-resolve"
        path: "docs/README.md"
        line: 3
        message: "links to `../gone.md`, which does not exist"
      """

  Scenario: A doc outside a site may link anywhere
    When I run "urn:urn-smith-tools:docs-check:operation:link-problems" with:
      """
      path: "notes/a.md"
      in-site: false
      readme: false
      repo-url: "https://github.com/o/r"
      links: 
        - target: "../rules.yml"
          line: 3
          resolved: "rules.yml"
          exists: true
          on-github: false
          same-site: true
        - target: "https://github.com/o/r/blob/main/gone.yml"
          line: 3
          resolved: "gone.yml"
          exists: false
          on-github: true
          same-site: true
        - target: "../docs/guide.md"
          line: 3
          resolved: "docs/guide.md"
          exists: true
          on-github: false
          same-site: false
      paths: []
      """
    Then the output is "result":
      """
      - rule: "links-resolve"
        path: "notes/a.md"
        line: 3
        message: "links to `https://github.com/o/r/blob/main/gone.yml`, which does not exist"
      """

  Scenario: A site page may link the repository on GitHub
    When I run "urn:urn-smith-tools:docs-check:operation:link-problems" with:
      """
      path: "docs/api/calls.md"
      in-site: true
      readme: false
      repo-url: "https://github.com/o/r"
      links: 
        - target: "https://github.com/o/r/blob/main/rules.yml"
          line: 3
          resolved: "rules.yml"
          exists: true
          on-github: true
          same-site: false
        - target: "https://github.com/o/r/blob/main/gone.yml"
          line: 3
          resolved: "gone.yml"
          exists: false
          on-github: true
          same-site: false
      paths: []
      """
    Then the output is "result":
      """
      - rule: "links-resolve"
        path: "docs/api/calls.md"
        line: 3
        message: "links to `https://github.com/o/r/blob/main/gone.yml`, which does not exist"
      """

  Scenario: A doc with no links and no spans passes
    When I run "urn:urn-smith-tools:docs-check:operation:link-problems" with:
      """
      path: "tool/README.md"
      in-site: false
      readme: true
      repo-url: "https://github.com/o/r"
      links: []
      paths: []
      """
    Then the output is "result":
      """
      []
      """
