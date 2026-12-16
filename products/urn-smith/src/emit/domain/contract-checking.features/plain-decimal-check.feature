Feature: plain-decimal-check
  True when no file of the set breaks the rule plain-decimal.

  Scenario: A bound in exponent form breaks plain-decimal
    When I run "urn:urn-smith:contract-checking:operation:plain-decimal-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            amount:
              description: The amount of the scenario
              intent: Gives the scenario a amount
              type-parameters: none
              type: decimal
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: 1e3
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A bound in plain digits keeps plain-decimal
    When I run "urn:urn-smith:contract-checking:operation:plain-decimal-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            amount:
              description: The amount of the scenario
              intent: Gives the scenario a amount
              type-parameters: none
              type: decimal
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: 1000
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A version in exponent form breaks plain-decimal
    When I run "urn:urn-smith:contract-checking:operation:plain-decimal-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1e3
            description: The invoices of a customer
            intent: Bills each customer once for each order
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A bound of .5 breaks plain-decimal
    When I run "urn:urn-smith:contract-checking:operation:plain-decimal-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            total:
              description: The total of an invoice
              intent: Bills a total that is not too small
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: .5
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A bound of 0x1F breaks plain-decimal
    When I run "urn:urn-smith:contract-checking:operation:plain-decimal-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            total:
              description: The total of an invoice
              intent: Bills a total that is not too small
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: 0x1F
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A bound of 0o17 breaks plain-decimal
    When I run "urn:urn-smith:contract-checking:operation:plain-decimal-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            total:
              description: The total of an invoice
              intent: Bills a total that is not too small
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: 0o17
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A bound of +5 breaks plain-decimal
    When I run "urn:urn-smith:contract-checking:operation:plain-decimal-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            total:
              description: The total of an invoice
              intent: Bills a total that is not too small
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: +5
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A bound of .inf breaks plain-decimal
    When I run "urn:urn-smith:contract-checking:operation:plain-decimal-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            total:
              description: The total of an invoice
              intent: Bills a total that is not too small
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: .inf
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A bound of -.inf breaks plain-decimal
    When I run "urn:urn-smith:contract-checking:operation:plain-decimal-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            total:
              description: The total of an invoice
              intent: Bills a total that is not too small
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: -.inf
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A bound of .nan breaks plain-decimal
    When I run "urn:urn-smith:contract-checking:operation:plain-decimal-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            total:
              description: The total of an invoice
              intent: Bills a total that is not too small
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: .nan
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A bound of -0 breaks plain-decimal
    When I run "urn:urn-smith:contract-checking:operation:plain-decimal-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            total:
              description: The total of an invoice
              intent: Bills a total that is not too small
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: -0
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A bound of 007 breaks plain-decimal
    When I run "urn:urn-smith:contract-checking:operation:plain-decimal-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            total:
              description: The total of an invoice
              intent: Bills a total that is not too small
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: 007
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A bound of 1.50 breaks plain-decimal
    When I run "urn:urn-smith:contract-checking:operation:plain-decimal-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            total:
              description: The total of an invoice
              intent: Bills a total that is not too small
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: 1.50
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A bound of 1.0 breaks plain-decimal
    When I run "urn:urn-smith:contract-checking:operation:plain-decimal-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            total:
              description: The total of an invoice
              intent: Bills a total that is not too small
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: 1.0
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A bound of -0.0 breaks plain-decimal
    When I run "urn:urn-smith:contract-checking:operation:plain-decimal-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            total:
              description: The total of an invoice
              intent: Bills a total that is not too small
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: -0.0
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A bound of a negative decimal keeps plain-decimal
    When I run "urn:urn-smith:contract-checking:operation:plain-decimal-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            total:
              description: The total of an invoice
              intent: Bills a total that is not too small
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: -0.25
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
