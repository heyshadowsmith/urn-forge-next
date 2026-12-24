Feature: valid-yaml-check
  True when no file of the set breaks the rule valid-yaml.

  Scenario: A section that is written two times breaks valid-yaml
    When I run "urn:urn-smith:contract-checking:operation:valid-yaml-check" with:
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
          rules: none
          operations: none
          rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A line with no colon breaks valid-yaml
    When I run "urn:urn-smith:contract-checking:operation:valid-yaml-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An alias that names nothing breaks valid-yaml
    When I run "urn:urn-smith:contract-checking:operation:valid-yaml-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses: *all
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A second document breaks valid-yaml
    When I run "urn:urn-smith:contract-checking:operation:valid-yaml-check" with:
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
          rules: none
          operations: none
          ---
          contract: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A contract with each section one time keeps the rule
    When I run "urn:urn-smith:contract-checking:operation:valid-yaml-check" with:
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
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
