Feature: tool-folders
  The paths of the folders that hold a domain contract, in order.

  Scenario: No folders
    When I run "urn:urn-smith-tools:tool-build:operation:tool-folders" with:
      """
      folders: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A folder with a contract and a folder without one
    When I run "urn:urn-smith-tools:tool-build:operation:tool-folders" with:
      """
      folders: [{"path": "/t/a", "files": ["a.contract.yaml", "a.ts"]}, {"path": "/t/plain", "files": ["plain.ts"]}]
      """
    Then the output is "result":
      """
      ["/t/a"]
      """

  Scenario: Tool folders come back in order
    When I run "urn:urn-smith-tools:tool-build:operation:tool-folders" with:
      """
      folders: [{"path": "/t/b", "files": ["b.contract.yaml"]}, {"path": "/t/a", "files": ["a.contract.yaml"]}]
      """
    Then the output is "result":
      """
      ["/t/a", "/t/b"]
      """

  Scenario: An empty folder is not a tool
    When I run "urn:urn-smith-tools:tool-build:operation:tool-folders" with:
      """
      folders: [{"path": "/t/empty", "files": []}]
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A name that only holds the suffix in its middle is not a contract
    When I run "urn:urn-smith-tools:tool-build:operation:tool-folders" with:
      """
      folders: [{"path": "/t/a", "files": ["a.contract.yaml.bak", "a.contract.yml"]}]
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A contract after other files still makes a tool
    When I run "urn:urn-smith-tools:tool-build:operation:tool-folders" with:
      """
      folders: [{"path": "/t/a", "files": ["README.md", "cli.ts", "a.contract.yaml"]}]
      """
    Then the output is "result":
      """
      ["/t/a"]
      """
