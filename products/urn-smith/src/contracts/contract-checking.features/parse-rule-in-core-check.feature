Feature: parse-rule-in-core-check
  True when no file of the set breaks the rule parse-rule-in-core.

  Scenario: A rule with no check outside the core breaks parse-rule-in-core
    When I run "urn:urn-smith:contract-checking:operation:parse-rule-in-core-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions: none
          rules:
            settled:
              description: The bill is settled
              intent: Gives the scenario a rule to check
              applies-to: none
              check: none
              failure-message: Must be settled
              fix: Settle the bill
              severity: error
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule with a check keeps parse-rule-in-core
    When I run "urn:urn-smith:contract-checking:operation:parse-rule-in-core-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions: none
          rules:
            settled:
              description: The bill is settled
              intent: Gives the scenario a rule to check
              applies-to: 
                - map
              check: urn:acme:billing:operation:settled-check
              failure-message: Must be settled
              fix: Settle the bill
              severity: error
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A rule outside the core with a check and no places breaks parse-rule-in-core
    When I run "urn:urn-smith:contract-checking:operation:parse-rule-in-core-check" with:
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
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to: none
              check: urn:acme:lab:operation:kept-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            kept-check:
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

  Scenario: A rule outside the core with places and no check breaks parse-rule-in-core
    When I run "urn:urn-smith:contract-checking:operation:parse-rule-in-core-check" with:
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
          definitions: none
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - decimal
              check: none
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule of the core with no check keeps parse-rule-in-core
    When I run "urn:urn-smith:contract-checking:operation:parse-rule-in-core-check" with:
      """
      value:
        core.contract.yaml: |
          contract:
            namespace: urn-smith
            domain: core
            version: 0.1.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions: none
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to: none
              check: none
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A rule of scenario-checking with no check keeps parse-rule-in-core
    When I run "urn:urn-smith:contract-checking:operation:parse-rule-in-core-check" with:
      """
      value:
        scenario-checking.contract.yaml: |
          contract:
            namespace: urn-smith
            domain: scenario-checking
            version: 0.1.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions: none
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to: none
              check: none
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations: none
      """
    Then the output is "result":
      """
      true
      """
