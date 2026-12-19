Feature: plain-text
  A line of Markdown without its markup, case and punctuation
  Lets docs-check find the same fact written in two places

  Scenario: Plain text drops Markdown, case and punctuation
    When I run "urn:urn-smith-tools:docs-check:operation:plain-text" with:
      """
      text: "- The **`risk`** [map](x.md) holds *every* rule!"
      """
    Then the output is "result":
      """
      "the risk map holds every rule"
      """

  Scenario: An image keeps its alt text
    When I run "urn:urn-smith-tools:docs-check:operation:plain-text" with:
      """
      text: "![A logo](logo.png) here"
      """
    Then the output is "result":
      """
      "a logo here"
      """

  Scenario: A heading mark goes
    When I run "urn:urn-smith-tools:docs-check:operation:plain-text" with:
      """
      text: "## Why It Matters"
      """
    Then the output is "result":
      """
      "why it matters"
      """

  Scenario: A numbered item mark goes
    When I run "urn:urn-smith-tools:docs-check:operation:plain-text" with:
      """
      text: "12. Step one"
      """
    Then the output is "result":
      """
      "step one"
      """

  Scenario: A quote mark goes
    When I run "urn:urn-smith-tools:docs-check:operation:plain-text" with:
      """
      text: "> Quoted text"
      """
    Then the output is "result":
      """
      "quoted text"
      """

  Scenario: Only the first mark goes
    When I run "urn:urn-smith-tools:docs-check:operation:plain-text" with:
      """
      text: "- > nested"
      """
    Then the output is "result":
      """
      "nested"
      """

  Scenario: A mark with no space after it stays as text
    When I run "urn:urn-smith-tools:docs-check:operation:plain-text" with:
      """
      text: "-dash and #hash"
      """
    Then the output is "result":
      """
      "-dash and hash"
      """

  Scenario: Apostrophes and hyphens stay
    When I run "urn:urn-smith-tools:docs-check:operation:plain-text" with:
      """
      text: "It's a well-known fact."
      """
    Then the output is "result":
      """
      "it's a well-known fact"
      """

  Scenario: Letters and numbers of other scripts stay
    When I run "urn:urn-smith-tools:docs-check:operation:plain-text" with:
      """
      text: "Gr\u00f6\u00dfe 42 \u00fcnd \u6570\u5b57"
      """
    Then the output is "result":
      """
      "gr\u00f6\u00dfe 42 \u00fcnd \u6570\u5b57"
      """

  Scenario: Runs of space become one space
    When I run "urn:urn-smith-tools:docs-check:operation:plain-text" with:
      """
      text: "  a\t\tb   c  "
      """
    Then the output is "result":
      """
      "a b c"
      """

  Scenario: Strikethrough and underscores go
    When I run "urn:urn-smith-tools:docs-check:operation:plain-text" with:
      """
      text: "~~old~~ __bold__ _em_"
      """
    Then the output is "result":
      """
      "old bold em"
      """

  Scenario: An empty line stays empty
    When I run "urn:urn-smith-tools:docs-check:operation:plain-text" with:
      """
      text: ""
      """
    Then the output is "result":
      """
      ""
      """
