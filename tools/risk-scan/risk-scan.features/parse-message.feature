Feature: parse-message
  Reads a message into its header, its type, scope and bang, its body and the trailers of its last paragraph
  Reads every commit message the same way, after carriage returns and comment lines are gone

  Scenario: Trailers come from the last paragraph
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-message" with:
      """
      raw: "feat: add x\n\nWhy it matters.\n\nEffect: additive\nFlag: auth.x"
      """
    Then the output is "result":
      """
      header: "feat: add x"
      type: "feat"
      breaking: false
      body: "Why it matters."
      trailers:
        - key: "Effect"
          value: "additive"
        - key: "Flag"
          value: "auth.x"
      """

  Scenario: A scope and a bang
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-message" with:
      """
      raw: "fix(api)!: stop a crash\n\nWhy."
      """
    Then the output is "result":
      """
      header: "fix(api)!: stop a crash"
      type: "fix"
      scope: "api"
      breaking: true
      body: "Why."
      trailers: []
      """

  Scenario: An empty scope
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-message" with:
      """
      raw: "fix(): x\n\nWhy."
      """
    Then the output is "result":
      """
      header: "fix(): x"
      type: "fix"
      scope: ""
      breaking: false
      body: "Why."
      trailers: []
      """

  Scenario: A header with no type
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-message" with:
      """
      raw: "Update the readme"
      """
    Then the output is "result":
      """
      header: "Update the readme"
      breaking: false
      body: ""
      trailers: []
      """

  Scenario: A type with no space after the colon
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-message" with:
      """
      raw: "fix:x"
      """
    Then the output is "result":
      """
      header: "fix:x"
      breaking: false
      body: ""
      trailers: []
      """

  Scenario: A last paragraph with a line that is not a trailer stays in the body
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-message" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify\nnot a trailer"
      """
    Then the output is "result":
      """
      header: "fix: x"
      type: "fix"
      breaking: false
      body: "Why.\n\nEffect: modify\nnot a trailer"
      trailers: []
      """

  Scenario: A trailer key must start with a letter or a digit
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-message" with:
      """
      raw: "fix: x\n\nWhy.\n\n-Effect: modify"
      """
    Then the output is "result":
      """
      header: "fix: x"
      type: "fix"
      breaking: false
      body: "Why.\n\n-Effect: modify"
      trailers: []
      """

  Scenario: A trailer needs a space after its colon
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-message" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect:modify"
      """
    Then the output is "result":
      """
      header: "fix: x"
      type: "fix"
      breaking: false
      body: "Why.\n\nEffect:modify"
      trailers: []
      """

  Scenario: Carriage returns and comment lines are gone
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-message" with:
      """
      raw: "fix: x\r\n\r\n# a comment\r\nWhy.\r\n\r\nEffect: modify\r\n"
      """
    Then the output is "result":
      """
      header: "fix: x"
      type: "fix"
      breaking: false
      body: "Why."
      trailers:
        - key: "Effect"
          value: "modify"
      """

  Scenario: Only the first line of the first paragraph is the header
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-message" with:
      """
      raw: "fix: x\nmore\n\nWhy.\n\nWhy again."
      """
    Then the output is "result":
      """
      header: "fix: x"
      type: "fix"
      breaking: false
      body: "Why.\n\nWhy again."
      trailers: []
      """

  Scenario: A line of spaces ends a paragraph
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-message" with:
      """
      raw: "fix: x\n   \nWhy.\n \t \nEffect: modify"
      """
    Then the output is "result":
      """
      header: "fix: x"
      type: "fix"
      breaking: false
      body: "Why."
      trailers:
        - key: "Effect"
          value: "modify"
      """

  Scenario: A trailer value loses its spaces at the end
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-message" with:
      """
      raw: "fix: x\n\nWhy.\n\nFlag: a.b   \nEffect: modify"
      """
    Then the output is "result":
      """
      header: "fix: x"
      type: "fix"
      breaking: false
      body: "Why."
      trailers:
        - key: "Flag"
          value: "a.b"
        - key: "Effect"
          value: "modify"
      """

  Scenario: A message of only trailers has no body
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-message" with:
      """
      raw: "fix: x\n\nEffect: modify"
      """
    Then the output is "result":
      """
      header: "fix: x"
      type: "fix"
      breaking: false
      body: ""
      trailers:
        - key: "Effect"
          value: "modify"
      """

  Scenario: An empty message
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-message" with:
      """
      raw: ""
      """
    Then the output is "result":
      """
      header: ""
      breaking: false
      body: ""
      trailers: []
      """
