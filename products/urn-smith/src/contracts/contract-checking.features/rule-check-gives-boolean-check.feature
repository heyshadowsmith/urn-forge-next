Feature: rule-check-gives-boolean-check
  True when no file of the set breaks the rule rule-check-gives-boolean.

  Scenario: A check that gives a decimal breaks rule-check-gives-boolean
    When I run "urn:urn-smith:contract-checking:operation:rule-check-gives-boolean-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            even-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            even:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:even-check
              failure-message: Must be even
              fix: Change the number
              severity: error
          operations:
            even-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:even-input
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A check that gives a boolean keeps rule-check-gives-boolean
    When I run "urn:urn-smith:contract-checking:operation:rule-check-gives-boolean-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            even-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            even:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:even-check
              failure-message: Must be even
              fix: Change the number
              severity: error
          operations:
            even-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:even-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A check that gives one of two booleans breaks rule-check-gives-boolean
    When I run "urn:urn-smith:contract-checking:operation:rule-check-gives-boolean-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            even-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            even:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:even-check
              failure-message: Must be even
              fix: Change the number
              severity: error
          operations:
            even-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:even-input
              outputs:
                - small:
                    value: boolean
                    rules: none
                    when: urn:acme:lab:operation:is-small
                - large:
                    value: boolean
                    rules: none
                    when: otherwise
              rules: none
            is-small:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:even-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A check that names a definition breaks another rule, and keeps rule-check-gives-boolean
    When I run "urn:urn-smith:contract-checking:operation:rule-check-gives-boolean-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            even-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            even:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:definition:even-input
              failure-message: Must be even
              fix: Change the number
              severity: error
          operations:
            even-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:even-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A check that names no operation breaks another rule, and keeps rule-check-gives-boolean
    When I run "urn:urn-smith:contract-checking:operation:rule-check-gives-boolean-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            even-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            even:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:odd-check
              failure-message: Must be even
              fix: Change the number
              severity: error
          operations:
            even-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:even-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """
