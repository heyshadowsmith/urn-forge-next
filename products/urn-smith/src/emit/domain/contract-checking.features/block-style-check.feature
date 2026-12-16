Feature: block-style-check
  True when no file of the set breaks the rule block-style.

  Scenario: A section in flow style breaks block-style
    When I run "urn:urn-smith:contract-checking:operation:block-style-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses: {}
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A section that is none keeps block-style
    When I run "urn:urn-smith:contract-checking:operation:block-style-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A section that is an empty list in flow style breaks block-style
    When I run "urn:urn-smith:contract-checking:operation:block-style-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.2.3
            description: The invoices of a customer
            intent: Bills each customer once for each order
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions: none
          rules: []
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Properties in flow style breaks block-style
    When I run "urn:urn-smith:contract-checking:operation:block-style-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions:
            line:
              description: One line of an invoice
              intent: Bills one product once
              type: object
              type-parameters: none
              properties: {label: string}
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """
