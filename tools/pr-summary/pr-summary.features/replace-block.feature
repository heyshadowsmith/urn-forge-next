Feature: replace-block
  The description of a pull request with its summary block replaced, or with the block put first when it has none
  Keeps the text that the author wrote around the summary

  Scenario: Replacing the block leaves other text alone
    When I run "urn:urn-smith-tools:pr-summary:operation:replace-block" with:
      """
      body: "Intro\n<!-- pr-summary:start -->\nold\n<!-- pr-summary:end -->\nOutro"
      block: "<!-- pr-summary:start -->\nnew\n<!-- pr-summary:end -->"
      """
    Then the output is "result":
      """
      "Intro\n<!-- pr-summary:start -->\nnew\n<!-- pr-summary:end -->\nOutro"
      """

  Scenario: A description with no block gets it first
    When I run "urn:urn-smith-tools:pr-summary:operation:replace-block" with:
      """
      body: "Hi"
      block: "B"
      """
    Then the output is "result":
      """
      "B\n\nHi"
      """

  Scenario: An empty description gets only the block
    When I run "urn:urn-smith-tools:pr-summary:operation:replace-block" with:
      """
      body: ""
      block: "<!-- pr-summary:start -->\nnew\n<!-- pr-summary:end -->"
      """
    Then the output is "result":
      """
      "<!-- pr-summary:start -->\nnew\n<!-- pr-summary:end -->"
      """

  Scenario: A start with no end gets the block first
    When I run "urn:urn-smith-tools:pr-summary:operation:replace-block" with:
      """
      body: "Intro\n<!-- pr-summary:start -->\nold"
      block: "<!-- pr-summary:start -->\nnew\n<!-- pr-summary:end -->"
      """
    Then the output is "result":
      """
      "<!-- pr-summary:start -->\nnew\n<!-- pr-summary:end -->\n\nIntro\n<!-- pr-summary:start -->\nold"
      """

  Scenario: An end with no start gets the block first
    When I run "urn:urn-smith-tools:pr-summary:operation:replace-block" with:
      """
      body: "old\n<!-- pr-summary:end -->\n"
      block: "<!-- pr-summary:start -->\nnew\n<!-- pr-summary:end -->"
      """
    Then the output is "result":
      """
      "<!-- pr-summary:start -->\nnew\n<!-- pr-summary:end -->\n\nold\n<!-- pr-summary:end -->"
      """

  Scenario: Trailing space after the block is trimmed when it goes first
    When I run "urn:urn-smith-tools:pr-summary:operation:replace-block" with:
      """
      body: "Hi\n\n  \n"
      block: "B"
      """
    Then the output is "result":
      """
      "B\n\nHi"
      """
