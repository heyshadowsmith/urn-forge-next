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
              body:
                string: x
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
              body:
                string: x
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
              body:
                string: x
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
              body:
                string: x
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
              body:
                string: x
      """
    Then the output is "result":
      """
      true
      """
