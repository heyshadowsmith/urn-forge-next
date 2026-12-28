Feature: i-regexp-pattern-check
  True when no file of the set breaks the rule i-regexp-pattern.

  Scenario: A pattern with an open group breaks i-regexp-pattern
    When I run "urn:urn-smith:contract-checking:operation:i-regexp-pattern-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: The code of the scenario
              intent: Gives the scenario a pattern
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '('
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A pattern with a lookahead breaks i-regexp-pattern
    When I run "urn:urn-smith:contract-checking:operation:i-regexp-pattern-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: The code of the scenario
              intent: Gives the scenario a pattern
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '(?=a)a'
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A pattern with ^ at its start breaks i-regexp-pattern
    When I run "urn:urn-smith:contract-checking:operation:i-regexp-pattern-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: The code of the scenario
              intent: Gives the scenario a pattern
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '^[A-Z]{2}'
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A pattern with $ at its end breaks i-regexp-pattern
    When I run "urn:urn-smith:contract-checking:operation:i-regexp-pattern-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: The code of the scenario
              intent: Gives the scenario a pattern
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '[A-Z]{2}$'
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A pattern with an escaped ^ at its start keeps i-regexp-pattern
    When I run "urn:urn-smith:contract-checking:operation:i-regexp-pattern-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: The code of the scenario
              intent: Gives the scenario a pattern
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '\^[A-Z$]{2}'
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A pattern with more than 2000 steps breaks i-regexp-pattern
    When I run "urn:urn-smith:contract-checking:operation:i-regexp-pattern-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: The code of the scenario
              intent: Gives the scenario a pattern
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: 'a{2001}'
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A pattern of the standard keeps i-regexp-pattern
    When I run "urn:urn-smith:contract-checking:operation:i-regexp-pattern-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: The code of the scenario
              intent: Gives the scenario a pattern
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '[A-Z]{2}(-[0-9]+)?'
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A choice that is not an I-Regexp keeps i-regexp-pattern
    When I run "urn:urn-smith:contract-checking:operation:i-regexp-pattern-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: The code of the scenario
              intent: Gives the scenario a choice
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - '('
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
