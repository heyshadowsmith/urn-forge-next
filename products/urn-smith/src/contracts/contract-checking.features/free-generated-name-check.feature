Feature: free-generated-name-check
  True when no file of the set breaks the rule free-generated-name.

  Scenario: An object line and a definition line-fields break free-generated-name
    When I run "urn:urn-smith:contract-checking:operation:free-generated-name-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            line-fields:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A generic definition box and an operation box-schema break free-generated-name
    When I run "urn:urn-smith:contract-checking:operation:free-generated-name-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                label: t
              rules: none
          rules: none
          operations:
            box-schema:
              description: Gives a text
              intent: Gives the scenario a function
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - result:
                    value: string
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A type parameter line and a definition line break free-generated-name
    When I run "urn:urn-smith:contract-checking:operation:free-generated-name-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                line: any
              properties:
                label: line
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An operation named then breaks free-generated-name
    When I run "urn:urn-smith:contract-checking:operation:free-generated-name-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
          rules: none
          operations:
            then:
              description: Gives a text
              intent: Gives the scenario a function
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - result:
                    value: string
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An operation named delete breaks free-generated-name
    When I run "urn:urn-smith:contract-checking:operation:free-generated-name-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
          rules: none
          operations:
            delete:
              description: Gives a text
              intent: Gives the scenario a function
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - result:
                    value: string
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Parts whose generated names all differ keep free-generated-name
    When I run "urn:urn-smith:contract-checking:operation:free-generated-name-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            line-field:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations:
            box-schema:
              description: Gives a text
              intent: Gives the scenario a function
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - result:
                    value: string
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An operation named next-step keeps free-generated-name
    When I run "urn:urn-smith:contract-checking:operation:free-generated-name-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
          rules: none
          operations:
            next-step:
              description: Gives a text
              intent: Gives the scenario a function
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - result:
                    value: string
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A definition box with no type parameter and an operation box-schema keeps free-generated-name
    When I run "urn:urn-smith:contract-checking:operation:free-generated-name-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
          rules: none
          operations:
            box-schema:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:box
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

  Scenario: A text line and a definition line-fields keeps free-generated-name
    When I run "urn:urn-smith:contract-checking:operation:free-generated-name-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules: none
            line-fields:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An operation with one output and a definition named after its result keeps free-generated-name
    When I run "urn:urn-smith:contract-checking:operation:free-generated-name-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            line: &a1
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            weigh-result: *a1
          rules: none
          operations:
            weigh:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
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

  Scenario: An operation with two outputs and a definition named after its result breaks free-generated-name
    When I run "urn:urn-smith:contract-checking:operation:free-generated-name-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            line: &a1
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            weigh-result: *a1
          rules: none
          operations:
            weigh:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - light:
                    value: none
                    rules: none
                    when: urn:acme:lab:operation:is-light
                - heavy:
                    value: decimal
                    rules: none
                    when: otherwise
              rules: none
            is-light:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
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

  Scenario: An operation with one output and an operation named after its output name keeps free-generated-name
    When I run "urn:urn-smith:contract-checking:operation:free-generated-name-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
          rules: none
          operations:
            weigh:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            weigh-output-name:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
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

  Scenario: An operation with two outputs and an operation named after its output name breaks free-generated-name
    When I run "urn:urn-smith:contract-checking:operation:free-generated-name-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
          rules: none
          operations:
            weigh:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - light:
                    value: none
                    rules: none
                    when: urn:acme:lab:operation:is-light
                - heavy:
                    value: decimal
                    rules: none
                    when: otherwise
              rules: none
            is-light:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            weigh-output-name:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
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

  Scenario: An operation with a rule and an operation named after its output name breaks free-generated-name
    When I run "urn:urn-smith:contract-checking:operation:free-generated-name-check" with:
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
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                input: urn:acme:lab:definition:line
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - input
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - operation
              check: urn:acme:lab:operation:kept-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:kept-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            weigh:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules:
                - urn:acme:lab:rule:kept: none
            weigh-output-name:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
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

  Scenario: Operations that give no value and a definition lab-implementation keeps free-generated-name
    When I run "urn:urn-smith:contract-checking:operation:free-generated-name-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            line: &a1
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            lab-implementation: *a1
          rules: none
          operations:
            store:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - done:
                    value: none
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: One operation that gives a value and a definition lab-implementation breaks free-generated-name
    When I run "urn:urn-smith:contract-checking:operation:free-generated-name-check" with:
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
            line: &a1
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            lab-implementation: *a1
          rules: none
          operations:
            store:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - done:
                    value: none
                    rules: none
                    when: always
              rules: none
            weigh:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - light:
                    value: none
                    rules: none
                    when: urn:urn-smith:core:operation:at-least-bound-check
                - heavy:
                    value: decimal
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      false
      """
