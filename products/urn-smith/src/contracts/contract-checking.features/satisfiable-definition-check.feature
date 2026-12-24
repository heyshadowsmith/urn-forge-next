Feature: satisfiable-definition-check
  True when no file of the set breaks the rule satisfiable-definition.

  Scenario: The rule satisfiable-definition refuses a uuid of at most 16 characters
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: uuid
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 16
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses a date of at least 11 characters
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
                - urn:urn-smith:core:rule:at-least-characters:
                    count: 11
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses a date of at most 9 characters
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses a uuid of at most 35 characters
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: uuid
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 35
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses a uuid of at least 37 characters
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: uuid
                - urn:urn-smith:core:rule:at-least-characters:
                    count: 37
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses a time of at most 8 characters
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: time
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 8
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses a date-time of at most 19 characters
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date-time
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 19
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses an email of at most 2 characters
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: email
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 2
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses a uri of at most 1 character
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: uri
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 1
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses a date that is also a uuid
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
            b:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:a
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: uuid
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses choices that are all too short
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - a
                      - b
                - urn:urn-smith:core:rule:at-least-characters:
                    count: 2
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses choices that are all below the bound
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - 1
                      - 2
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 5
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses choices that no pattern matches
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - a
                      - b
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[0-9]+"
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses choices that share no choice across a narrowing
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - a
                      - b
            b:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:a
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - c
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses bounds that cross in a narrowing
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 5
            b:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:a
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 2
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses an exclusive bound that meets a bound in a narrowing
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:more-than-bound:
                    bound: 5
            b:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:a
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 5
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses lengths that cross in a narrowing
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 8
            b:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:a
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-characters:
                    count: 10
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses bounds with no number of 1 digit between them
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 1
            b:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:a
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0.05
                - urn:urn-smith:core:rule:less-than-bound:
                    bound: 0.1
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses exclusive bounds next to each other with no digits
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 0
                - urn:urn-smith:core:rule:more-than-bound:
                    bound: 1
                - urn:urn-smith:core:rule:less-than-bound:
                    bound: 2
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses bounds with no multiple between them
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:multiple-of-factor:
                    factor: 5
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 6
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses at most -1 characters
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: -1
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses at most -1 items
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-items:
                    count: -1
              items: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses at most -1 entries
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-entries:
                    count: -1
              keys: string
              values: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses item counts that cross in a narrowing
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-items:
                    count: 2
              items: string
            b:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:a
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 3
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses entry counts that cross in a narrowing
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-entries:
                    count: 2
              keys: string
              values: decimal
            b:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:a
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-entries:
                    count: 3
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses a bound that meets an exclusive bound in a narrowing
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 5
            b:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:a
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:less-than-bound:
                    bound: 5
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses bounds with no multiple of a negative factor between them
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:multiple-of-factor:
                    factor: -5
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 6
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses 3 distinct booleans
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
                - urn:urn-smith:core:rule:at-least-items:
                    count: 3
              items: boolean
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses 3 distinct items of 2 choices, in a narrowing
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - s
                      - m
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
              items: urn:acme:lab:definition:size
            b:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:a
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 3
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses 3 distinct booleans of a generic list
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t: boolean
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
                - urn:urn-smith:core:rule:at-least-items:
                    count: 3
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses 3 distinct booleans of a generic list of a generic list
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            bag:
              description: A part of the lab
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t: u
              type-parameters:
                u: any
              rules: none
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type:
                urn:acme:lab:definition:bag:
                  u: boolean
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
                - urn:urn-smith:core:rule:at-least-items:
                    count: 3
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition refuses 3 entries with 2 keys
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - s
                      - m
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-entries:
                    count: 3
              keys: urn:acme:lab:definition:size
              values: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The rule satisfiable-definition takes a uuid of 36 characters
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: uuid
                - urn:urn-smith:core:rule:at-least-characters:
                    count: 36
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 36
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The rule satisfiable-definition takes the shortest text of each format
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 10
            b:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: time
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
            c:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date-time
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 20
            d:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: email
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 3
            e:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: uri
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 2
            f:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: email
                - urn:urn-smith:core:rule:at-least-characters:
                    count: 100
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The rule satisfiable-definition takes one choice that keeps each rule
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - a
                      - bb
                - urn:urn-smith:core:rule:at-least-characters:
                    count: 2
            b:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:a
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - bb
                      - c
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The rule satisfiable-definition takes bounds that meet
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 5
            b:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:a
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 5
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The rule satisfiable-definition takes bounds with one number of 1 digit
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 1
            b:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:a
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0.05
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 0.1
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The rule satisfiable-definition takes bounds with one multiple below 0
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:multiple-of-factor:
                    factor: 5
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: -9
                - urn:urn-smith:core:rule:less-than-bound:
                    bound: -4
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The rule satisfiable-definition takes one number of 2 digits between exclusive bounds
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
                - urn:urn-smith:core:rule:more-than-bound:
                    bound: 1
                - urn:urn-smith:core:rule:less-than-bound:
                    bound: 1.02
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The rule satisfiable-definition takes a multiple of a negative factor
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:multiple-of-factor:
                    factor: -5
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 6
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 10
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The rule satisfiable-definition takes a multiple of a factor above 10
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:multiple-of-factor:
                    factor: 12
                - urn:urn-smith:core:rule:more-than-bound:
                    bound: 12
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 24
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The rule satisfiable-definition takes a list and a map with no entry
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-items:
                    count: 0
              items: string
            b:
              description: A part of the lab
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-entries:
                    count: 0
              keys: string
              values: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The rule satisfiable-definition takes a multiple of the factor that is the lower bound
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:multiple-of-factor:
                    factor: 5
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 5
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The rule satisfiable-definition takes one multiple above an exclusive bound
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:multiple-of-factor:
                    factor: 5
                - urn:urn-smith:core:rule:more-than-bound:
                    bound: 6
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 10
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The rule satisfiable-definition takes 3 distinct numbers
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
                - urn:urn-smith:core:rule:at-least-items:
                    count: 3
              items: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The rule satisfiable-definition takes 2 distinct booleans
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
                - urn:urn-smith:core:rule:at-least-items:
                    count: 2
              items: boolean
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The rule satisfiable-definition takes 3 booleans that can repeat
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 3
              items: boolean
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The rule satisfiable-definition takes 2 entries with 2 keys
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - s
                      - m
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-entries:
                    count: 2
              keys: urn:acme:lab:definition:size
              values: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A cycle of definitions keeps satisfiable-definition
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:b
              type-parameters: none
              rules: none
            b:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:a
              type-parameters: none
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A factor of 0 keeps satisfiable-definition
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:multiple-of-factor:
                    factor: 0
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 2
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A choice with a factor of 0 keeps satisfiable-definition
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:multiple-of-factor:
                    factor: 0
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - 1
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A digit limit of 1.5 keeps satisfiable-definition
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 1.5
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 2
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A digit limit of -1 keeps satisfiable-definition
    When I run "urn:urn-smith:contract-checking:operation:satisfiable-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: -1
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 2
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
