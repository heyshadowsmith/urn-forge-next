Feature: manifest-of
  The manifest next to a lockfile, such as package.json for package-lock.json, or an empty text for another file
  Scores a lockfile change through the dependencies of its manifest

  Scenario: An npm lockfile in a folder
    When I run "urn:urn-smith-tools:risk-scan:operation:manifest-of" with:
      """
      path: "web/package-lock.json"
      """
    Then the output is "result":
      """
      "web/package.json"
      """

  Scenario: Each lockfile at the root
    When I run "urn:urn-smith-tools:risk-scan:operation:manifest-of" with:
      """
      path: "npm-shrinkwrap.json"
      """
    Then the output is "result":
      """
      "package.json"
      """

  Scenario: A yarn lockfile
    When I run "urn:urn-smith-tools:risk-scan:operation:manifest-of" with:
      """
      path: "a/yarn.lock"
      """
    Then the output is "result":
      """
      "a/package.json"
      """

  Scenario: A pnpm lockfile
    When I run "urn:urn-smith-tools:risk-scan:operation:manifest-of" with:
      """
      path: "pnpm-lock.yaml"
      """
    Then the output is "result":
      """
      "package.json"
      """

  Scenario: A Go checksum file
    When I run "urn:urn-smith-tools:risk-scan:operation:manifest-of" with:
      """
      path: "svc/go.sum"
      """
    Then the output is "result":
      """
      "svc/go.mod"
      """

  Scenario: A Cargo lockfile
    When I run "urn:urn-smith-tools:risk-scan:operation:manifest-of" with:
      """
      path: "Cargo.lock"
      """
    Then the output is "result":
      """
      "Cargo.toml"
      """

  Scenario: A Poetry lockfile
    When I run "urn:urn-smith-tools:risk-scan:operation:manifest-of" with:
      """
      path: "py/poetry.lock"
      """
    Then the output is "result":
      """
      "py/pyproject.toml"
      """

  Scenario: A Gemfile lockfile
    When I run "urn:urn-smith-tools:risk-scan:operation:manifest-of" with:
      """
      path: "Gemfile.lock"
      """
    Then the output is "result":
      """
      "Gemfile"
      """

  Scenario: A file that is not a lockfile
    When I run "urn:urn-smith-tools:risk-scan:operation:manifest-of" with:
      """
      path: "web/package.json"
      """
    Then the output is "result":
      """
      ""
      """

  Scenario: A lockfile name inside another name
    When I run "urn:urn-smith-tools:risk-scan:operation:manifest-of" with:
      """
      path: "old-package-lock.json"
      """
    Then the output is "result":
      """
      ""
      """
