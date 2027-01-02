Feature: settings-in-use
  The settings at the base, with the address of the repository at the head when the head has one
  Lets a pull request change the address of the repository, and no other setting

  Scenario: the head changes the address of the repository
    When I run "urn:urn-smith-tools:docs-check:operation:settings-in-use" with:
      """
      base:
        version: 1
        mode: enforce
        repo-url: "https://github.com/old/r"
        sites: []
        decisions:
          dir: decisions
          triggers: []
        readme-optional: []
        unlisted: []
        drift: []
        duplicates:
          min-words: 1
          exempt: []
      head:
        version: 1
        mode: enforce
        repo-url: "https://github.com/new/r"
        sites: []
        decisions:
          dir: decisions
          triggers: []
        readme-optional: []
        unlisted: []
        drift: []
        duplicates:
          min-words: 1
          exempt: []
      """
    Then the output is "result":
      """
      version: 1
      mode: enforce
      repo-url: "https://github.com/new/r"
      sites: []
      decisions:
        dir: decisions
        triggers: []
      readme-optional: []
      unlisted: []
      drift: []
      duplicates:
        min-words: 1
        exempt: []
      """

  Scenario: the head has no address
    When I run "urn:urn-smith-tools:docs-check:operation:settings-in-use" with:
      """
      base:
        version: 1
        mode: enforce
        repo-url: "https://github.com/old/r"
        sites: []
        decisions:
          dir: decisions
          triggers: []
        readme-optional: []
        unlisted: []
        drift: []
        duplicates:
          min-words: 1
          exempt: []
      head:
        version: 1
        mode: enforce
        sites: []
        decisions:
          dir: decisions
          triggers: []
        readme-optional: []
        unlisted: []
        drift: []
        duplicates:
          min-words: 1
          exempt: []
      """
    Then the output is "result":
      """
      version: 1
      mode: enforce
      repo-url: "https://github.com/old/r"
      sites: []
      decisions:
        dir: decisions
        triggers: []
      readme-optional: []
      unlisted: []
      drift: []
      duplicates:
        min-words: 1
        exempt: []
      """

  Scenario: only the head has an address
    When I run "urn:urn-smith-tools:docs-check:operation:settings-in-use" with:
      """
      base:
        version: 1
        mode: enforce
        sites: []
        decisions:
          dir: decisions
          triggers: []
        readme-optional: []
        unlisted: []
        drift: []
        duplicates:
          min-words: 1
          exempt: []
      head:
        version: 1
        mode: enforce
        repo-url: "https://github.com/new/r"
        sites: []
        decisions:
          dir: decisions
          triggers: []
        readme-optional: []
        unlisted: []
        drift: []
        duplicates:
          min-words: 1
          exempt: []
      """
    Then the output is "result":
      """
      version: 1
      mode: enforce
      repo-url: "https://github.com/new/r"
      sites: []
      decisions:
        dir: decisions
        triggers: []
      readme-optional: []
      unlisted: []
      drift: []
      duplicates:
        min-words: 1
        exempt: []
      """

  Scenario: the head changes the mode
    When I run "urn:urn-smith-tools:docs-check:operation:settings-in-use" with:
      """
      base:
        version: 1
        mode: enforce
        repo-url: "https://github.com/old/r"
        sites: []
        decisions:
          dir: decisions
          triggers: []
        readme-optional: []
        unlisted: []
        drift: []
        duplicates:
          min-words: 1
          exempt: []
      head:
        version: 1
        mode: shadow
        repo-url: "https://github.com/old/r"
        sites: []
        decisions:
          dir: decisions
          triggers: []
        readme-optional: []
        unlisted: []
        drift: []
        duplicates:
          min-words: 1
          exempt: []
      """
    Then the output is "result":
      """
      version: 1
      mode: enforce
      repo-url: "https://github.com/old/r"
      sites: []
      decisions:
        dir: decisions
        triggers: []
      readme-optional: []
      unlisted: []
      drift: []
      duplicates:
        min-words: 1
        exempt: []
      """
