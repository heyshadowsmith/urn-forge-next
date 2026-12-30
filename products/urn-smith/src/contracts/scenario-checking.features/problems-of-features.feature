Feature: problems-of-features
  The problems that the feature files of a domain have without a run, each with its message and its fix.

  Scenario: A domain with no operation and no feature file has no problem
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations: []
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts: {}
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Feature files that cover each output have no problem
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A file with no Feature line stops at its first line
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
          shop.features/other.feature:
            - ''
            - 'Scenario: Two items'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/other.feature:2
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must be a Feature line, because it is the first line of the file
        fix: 'Write Feature: and the name of the operation before the first scenario'
        found: 'Scenario: Two items'
        example:
          - 'Feature: <operation name>'
      """

  Scenario: A file with only a Feature line has no scenario
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:1
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have a scenario
        fix: Add a scenario to the file, in the form of the example
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: An empty file has no Feature line and no scenario
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:1
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have a Feature line and a scenario
        fix: Write a Feature line with the name of the operation, then a scenario, in the form of the example
        example:
          - 'Feature: <operation name>'
          - ''
          - '  Scenario: <what this scenario shows>'
          - '    When I run "urn:acme:shop:operation:price" with:'
          - '      """'
          - '      amount: <amount>'
          - '      member: <boolean>'
          - '      """'
          - '    Then the output is "cost":'
          - '      """'
          - '      <the value that the contract says>'
          - '      """'
      """

  Scenario: Text between the Feature line and the first scenario is a description
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - '  The price of an amount.'
            - '  Then the output is "wrong"'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A line with no known form gets the nearest step
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Wrong step'
            - '    When I runs "urn:acme:shop:operation:price" with:'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:21
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must be one of the two When steps
        fix: 'Write the line in the form When I run "<operation URN>" with:'
        found: 'When I runs "urn:acme:shop:operation:price" with:'
        allowed: 'When I run "<operation URN>" with: | When I check a "<definition URN>" with:'
      """

  Scenario: A line that starts like no step gets each form
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: And'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    And the output is 4'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:25
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must be one of the eight steps
        fix: Write the line as one of the allowed steps
        found: And the output is 4
        allowed: 'When I run "<operation URN>" with: | When I check a "<definition URN>" with: | Then the output is "<output>": | Then the output is "<output>" | Then the input is refused by "<rule URN>" | Then the value is refused by "<rule URN>" | Then the run fails | Then the run fails with the reason "<reason>"'
      """

  Scenario: A Then line that is like no step gets the Then forms
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Then'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then it all goes well'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:25
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must be one of the six Then steps
        fix: Write the line as one of the allowed steps
        found: Then it all goes well
        allowed: 'Then the output is "<output>": | Then the output is "<output>" | Then the input is refused by "<rule URN>" | Then the value is refused by "<rule URN>" | Then the run fails | Then the run fails with the reason "<reason>"'
      """

  Scenario: A failed run with an empty reason gets the two correct forms
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Fails'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the run fails with the reason ""'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:25
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must be one of the six Then steps
        fix: Write Then the run fails, or Then the run fails with the reason "<reason>"
        found: Then the run fails with the reason ""
        allowed: 'Then the output is "<output>": | Then the output is "<output>" | Then the input is refused by "<rule URN>" | Then the value is refused by "<rule URN>" | Then the run fails | Then the run fails with the reason "<reason>"'
      """

  Scenario: A failed run can have a reason or no reason
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Fails'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the run fails'
            - ''
            - '  Scenario: Fails with a reason'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the run fails with the reason "no stock"'
            - ''
      """
    Then the output is "result":
      """
      []
      """

  Scenario: After a wrong line, the rest of its scenario gives no problem, and the next scenario is read
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Wrong'
            - '    Given a shop'
            - '    Given a price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:4
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must be one of the eight steps
        fix: Write the line as one of the allowed steps
        found: Given a shop
        allowed: 'When I run "<operation URN>" with: | When I check a "<definition URN>" with: | Then the output is "<output>": | Then the output is "<output>" | Then the input is refused by "<rule URN>" | Then the value is refused by "<rule URN>" | Then the run fails | Then the run fails with the reason "<reason>"'
      """

  Scenario: An operation with a small mistake in its name gets the correct URN
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Typo'
            - '    When I run "urn:acme:shop:operation:prise" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:21
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must name an operation that exists
        fix: Write urn:acme:shop:operation:price in place of urn:acme:shop:operation:prise, or delete this scenario when the contract no longer has the operation
        found: urn:acme:shop:operation:prise
      """

  Scenario: An operation with no near name gets each operation that a step can name
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used:
            - urn: urn:acme:shop:operation:add
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Unknown'
            - '    When I run "urn:acme:shop:operation:tomorrow" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:21
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must name an operation that exists
        fix: Write one of the allowed names, or delete this scenario when the contract no longer has the operation
        found: urn:acme:shop:operation:tomorrow
        allowed: urn:acme:shop:operation:price, urn:acme:shop:operation:add
      """

  Scenario: The correct name in the URN of another contract gets the full URN
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Other'
            - '    When I run "urn:acme:store:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:21
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must name an operation that exists
        fix: Write urn:acme:shop:operation:price in place of urn:acme:store:operation:price, or delete this scenario when the contract no longer has the operation
        found: urn:acme:store:operation:price
      """

  Scenario: An operation of a contract that the domain uses is known
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used:
            - urn: urn:acme:shop:operation:add
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Used'
            - '    When I run "urn:acme:shop:operation:add" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      2'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A definition that does not exist gets the nearest definition
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Def'
            - '    When I check a "urn:acme:shop:definition:amounts" with:'
            - '      """'
            - '      1.5'
            - '      """'
            - '    Then the value is refused by "urn:acme:shop:rule:even"'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:21
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must name a definition that exists
        fix: Write urn:acme:shop:definition:amount in place of urn:acme:shop:definition:amounts, or delete this scenario when the contract no longer has the definition
        found: urn:acme:shop:definition:amounts
      """

  Scenario: A rule that does not exist gets each rule that a step can name
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals:
            - urn:acme:shop:rule:even
            - urn:urn-smith:core:rule:at-least-bound
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Rule'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the input is refused by "urn:acme:shop:rule:positive"'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:25
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must name a rule that exists
        fix: Write one of the allowed names, or delete this scenario when the contract no longer has the rule
        found: urn:acme:shop:rule:positive
        allowed: urn:acme:shop:rule:even
      """

  Scenario: A refused value and a refused input with known rules have no problem
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: V'
            - '    When I check a "urn:acme:shop:definition:amount" with:'
            - '      """'
            - '      1.5'
            - '      """'
            - '    Then the value is refused by "urn:acme:shop:rule:even"'
            - ''
            - '  Scenario: I'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the input is refused by "urn:acme:shop:rule:even"'
            - ''
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A Then step with no When step before it
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Order'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:21
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have a When step before its Then step
        fix: Write a When step before this line
        found: 'Then the output is "cost":'
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: A second When step
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Two'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:25
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have one When step
        fix: 'Remove this step, or write Scenario: and a title before it to start another scenario'
        found: 'When I run "urn:acme:shop:operation:price" with:'
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: A second Then step
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Two'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - '    Then the output is "free"'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:29
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have one Then step
        fix: 'Remove this step, or write Scenario: and a title before it to start another scenario'
        found: Then the output is "free"
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: A scenario with no step, and one with only a When step
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Empty'
            - ''
            - '  Scenario: Half'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:20
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have one When step and one Then step
        fix: Add a When step and a Then step to the scenario
        found: 0 steps
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      - place: shop.features/price.feature:22
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have one When step and one Then step
        fix: Add a Then step to the scenario
        found: only the When step
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: A run with no doc string
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: No doc'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:21
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have a doc string after a step that ends with a colon
        fix: Write the value between two lines with """ after this step
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: A check with no doc string
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: No doc'
            - '    When I check a "urn:acme:shop:definition:amount" with:'
            - '    Then the value is refused by "urn:acme:shop:rule:even"'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:21
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have a doc string after a step that ends with a colon
        fix: Write the value between two lines with """ after this step
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: An output step with a colon and no doc string
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: No doc'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:25
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have a doc string after a step that ends with a colon
        fix: Write the value between two lines with """ after this step
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: A doc string with no end
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Open'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:22
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have an end of the doc string
        fix: Write a line with """ after the last line of the value
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: An output doc string with no end shows the output in the example
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Open'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "free"'
            - '      """'
            - '      4'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:26
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have an end of the doc string
        fix: Write a line with """ after the last line of the value
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "free"'
      """

  Scenario: A check with an open doc string shows an example of the operation of the file
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Open'
            - '    When I check a "urn:acme:shop:definition:amount" with:'
            - '      """'
            - '      4'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:22
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have an end of the doc string
        fix: Write a line with """ after the last line of the value
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: A run with an empty input, and an output with an empty value
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Hole'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      '
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: Hole'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      '
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:21
        rule: urn:urn-smith:scenario-checking:rule:filled-input
        message: Must have an input or a value, not an empty doc string
        fix: Write the input or the value as YAML in the doc string
        found: an empty doc string
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      - place: shop.features/price.feature:35
        rule: urn:urn-smith:scenario-checking:rule:filled-scenario
        message: Must have an expected value, not an empty doc string
        fix: Write the value that the contract says the operation gives, as YAML in the doc string
        found: an empty doc string
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: An output that has a value needs the colon
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: No colon'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost"'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:25
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have a colon and a value, because the output cost has a value
        fix: Write Then the output is "cost":, with the value in a doc string
        found: Then the output is "cost"
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: An output with no value cannot have the colon
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Colon'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "free":'
            - '      """'
            - '      4'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:25
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have no colon and no value, because the output free has no value
        fix: Write Then the output is "free", and remove the doc string
        found: 'Then the output is "free":'
      """

  Scenario: A doc string after a step with no colon
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Doc'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "free"'
            - '      """'
            - '      4'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:25
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have no doc string, because the output free has no value
        fix: Remove the doc string after this step
        found: Then the output is "free"
      """

  Scenario: A doc string after a step with no colon, for an output that the operation does not have
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Doc'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "total"'
            - '      """'
            - '      4'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:25
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have a colon, because a doc string is after the step
        fix: 'Write Then the output is "total":'
        found: Then the output is "total"
      """

  Scenario: An output that the operation does not have is left to the run
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Other'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "total":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: Other'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "nothing"'
            - ''
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A check followed by an output
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Check'
            - '    When I check a "urn:acme:shop:definition:amount" with:'
            - '      """'
            - '      1.5'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:25
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must check a value only with the step that the value is refused
        fix: Write Then the value is refused by "<rule URN>", or change the When step to When I run
      """

  Scenario: A run followed by a refused value
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Run'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the value is refused by "urn:acme:shop:rule:even"'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:25
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must check a value only with the step that the value is refused
        fix: Write Then the value is refused by "<rule URN>", or change the When step to When I run
      """

  Scenario: The problems of a file are in the order of its lines
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Hole'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      '
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: Empty'
            - ''
            - '  Scenario: Wrong'
            - '    Given a shop'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:4
        rule: urn:urn-smith:scenario-checking:rule:filled-input
        message: Must have an input or a value, not an empty doc string
        fix: Write the input or the value as YAML in the doc string
        found: an empty doc string
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      - place: shop.features/price.feature:13
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have one When step and one Then step
        fix: Add a When step and a Then step to the scenario
        found: 0 steps
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      - place: shop.features/price.feature:16
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must be one of the eight steps
        fix: Write the line as one of the allowed steps
        found: Given a shop
        allowed: 'When I run "<operation URN>" with: | When I check a "<definition URN>" with: | Then the output is "<output>": | Then the output is "<output>" | Then the input is refused by "<rule URN>" | Then the value is refused by "<rule URN>" | Then the run fails | Then the run fails with the reason "<reason>"'
      """

  Scenario: An example names the operation of the step, and not the first operation
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
            - urn: urn:acme:shop:operation:weigh
              input:
                - 'n: <count>'
              outputs:
                - name: heavy
                  valued: false
                - name: light
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
          shop.features/weigh.feature:
            - 'Feature: weigh'
            - ''
            - '  Scenario: H'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 9'
            - '      """'
            - '    Then the output is "heavy"'
            - ''
            - '  Scenario: L'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "light":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Open'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '    Then the output is "light":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Half'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/weigh.feature:21
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have a doc string after a step that ends with a colon
        fix: Write the value between two lines with """ after this step
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:weigh" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "light":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      - place: shop.features/weigh.feature:27
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have one When step and one Then step
        fix: Add a Then step to the scenario
        found: only the When step
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:weigh" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "heavy"'
      """

  Scenario: A file whose name is no operation gets an example of the first operation
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
          shop.features/extra.feature:
            - 'Feature: extra'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/extra.feature:1
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have a scenario
        fix: Add a scenario to the file, in the form of the example
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: With no operation, the example is of another domain
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations: []
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/extra.feature:
            - 'Feature: extra'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/extra.feature:1
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have a scenario
        fix: Add a scenario to the file, in the form of the example
        example:
          - 'Scenario: Two times 2 is 4'
          - '  When I run "urn:acme:grading:operation:double" with:'
          - '    """'
          - '    n: 2'
          - '    """'
          - '  Then the output is "result":'
          - '    """'
          - '    4'
          - '    """'
      """

  Scenario: A number with an exponent is not plain, in an input, a value and an output
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: In'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 1e3'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      2.50'
            - '      """'
            - ''
            - '  Scenario: Val'
            - '    When I check a "urn:acme:shop:definition:amount" with:'
            - '      """'
            - '      0x1F'
            - '      """'
            - '    Then the value is refused by "urn:acme:shop:rule:even"'
            - ''
            - '  Scenario: Out'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      - 1'
            - '      - .5'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:21
        rule: urn:urn-smith:scenario-checking:rule:plain-number
        message: Must write each number as digits, such as 1000
        fix: Write the number as digits with an optional minus and fraction
        found: 1e3 is not a plain number
      - place: shop.features/price.feature:31
        rule: urn:urn-smith:scenario-checking:rule:plain-number
        message: Must write each number as digits, such as 1000
        fix: Write the number as digits with an optional minus and fraction
        found: 0x1F is not a plain number
      - place: shop.features/price.feature:42
        rule: urn:urn-smith:scenario-checking:rule:plain-number
        message: Must write each number as digits, such as 1000
        fix: Write the number as digits with an optional minus and fraction
        found: .5 is not a plain number
      """

  Scenario: A text that looks like a number, and a doc string that is no YAML, give no number problem
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Text'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: "1e3"'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      a: 1e3'
            - '      a: 2'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Each output with no scenario is a gap
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts: {}
      """
    Then the output is "result":
      """
      - place: shop.contract.yaml#/operations/price/outputs/0
        rule: urn:urn-smith:scenario-checking:rule:covered-output
        message: Must have a filled scenario that expects the output cost
        fix: Add the scenario to shop.features/price.feature, with a value in place of each <...>
        example:
          - 'Scenario: price gives cost'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      - place: shop.contract.yaml#/operations/price/outputs/1
        rule: urn:urn-smith:scenario-checking:rule:covered-output
        message: Must have a filled scenario that expects the output free
        fix: Add the scenario to shop.features/price.feature, with a value in place of each <...>
        example:
          - 'Scenario: price gives free'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "free"'
      """

  Scenario: An output with a value and one with no value each need their own scenario
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.contract.yaml#/operations/price/outputs/1
        rule: urn:urn-smith:scenario-checking:rule:covered-output
        message: Must have a filled scenario that expects the output free
        fix: Add the scenario to shop.features/price.feature, with a value in place of each <...>
        example:
          - 'Scenario: price gives free'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "free"'
      """

  Scenario: A file with a problem hides the gaps of its operation, and not those of another
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
            - urn: urn:acme:shop:operation:weigh
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Empty'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have one When step and one Then step
        fix: Add a When step and a Then step to the scenario
        found: 0 steps
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      - place: shop.contract.yaml#/operations/weigh/outputs/0
        rule: urn:urn-smith:scenario-checking:rule:covered-output
        message: Must have a filled scenario that expects the output result
        fix: Add the scenario to shop.features/weigh.feature, with a value in place of each <...>
        example:
          - 'Scenario: weigh gives result'
          - '  When I run "urn:acme:shop:operation:weigh" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "result":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: A refused input or a failed run covers no output
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: I'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the input is refused by "urn:acme:shop:rule:even"'
            - ''
            - '  Scenario: F'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the run fails'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.contract.yaml#/operations/price/outputs/0
        rule: urn:urn-smith:scenario-checking:rule:covered-output
        message: Must have a filled scenario that expects the output cost
        fix: Add the scenario to shop.features/price.feature, with a value in place of each <...>
        example:
          - 'Scenario: price gives cost'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      - place: shop.contract.yaml#/operations/price/outputs/1
        rule: urn:urn-smith:scenario-checking:rule:covered-output
        message: Must have a filled scenario that expects the output free
        fix: Add the scenario to shop.features/price.feature, with a value in place of each <...>
        example:
          - 'Scenario: price gives free'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "free"'
      """

  Scenario: An open doc string of a run shows the operation of that run
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
            - urn: urn:acme:shop:operation:weigh
              input:
                - 'n: <count>'
              outputs:
                - name: heavy
                  valued: false
                - name: light
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Light'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "light":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Heavy'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 9'
            - '      """'
            - '    Then the output is "heavy"'
            - ''
            - '  Scenario: Other'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 1'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:39
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have an end of the doc string
        fix: Write a line with """ after the last line of the value
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:weigh" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "heavy"'
      """

  Scenario: An open doc string of an output shows the operation of the When step
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
            - urn: urn:acme:shop:operation:weigh
              input:
                - 'n: <count>'
              outputs:
                - name: heavy
                  valued: false
                - name: light
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Light'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "light":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Heavy'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 9'
            - '      """'
            - '    Then the output is "heavy"'
            - ''
            - '  Scenario: Other'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "light":'
            - '      """'
            - '      4'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:43
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have an end of the doc string
        fix: Write a line with """ after the last line of the value
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:weigh" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "light":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: A second When step shows the operation of the first
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
            - urn: urn:acme:shop:operation:weigh
              input:
                - 'n: <count>'
              outputs:
                - name: heavy
                  valued: false
                - name: light
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Light'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "light":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Heavy'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 9'
            - '      """'
            - '    Then the output is "heavy"'
            - ''
            - '  Scenario: Other'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:42
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have one When step
        fix: 'Remove this step, or write Scenario: and a title before it to start another scenario'
        found: 'When I run "urn:acme:shop:operation:price" with:'
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:weigh" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "heavy"'
      """

  Scenario: An output with no colon shows the operation of the When step
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
            - urn: urn:acme:shop:operation:weigh
              input:
                - 'n: <count>'
              outputs:
                - name: heavy
                  valued: false
                - name: light
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Light'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "light":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Heavy'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 9'
            - '      """'
            - '    Then the output is "heavy"'
            - ''
            - '  Scenario: Other'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "light"'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:42
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have a colon and a value, because the output light has a value
        fix: Write Then the output is "light":, with the value in a doc string
        found: Then the output is "light"
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:weigh" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "light":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: A When step with no Then step shows its operation
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
            - urn: urn:acme:shop:operation:weigh
              input:
                - 'n: <count>'
              outputs:
                - name: heavy
                  valued: false
                - name: light
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Light'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "light":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Heavy'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 9'
            - '      """'
            - '    Then the output is "heavy"'
            - ''
            - '  Scenario: Other'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:37
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have one When step and one Then step
        fix: Add a Then step to the scenario
        found: only the When step
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:weigh" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "heavy"'
      """

  Scenario: A step with no doc string shows its operation and its output
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
            - urn: urn:acme:shop:operation:weigh
              input:
                - 'n: <count>'
              outputs:
                - name: heavy
                  valued: false
                - name: light
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Light'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "light":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Heavy'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 9'
            - '      """'
            - '    Then the output is "heavy"'
            - ''
            - '  Scenario: Other'
            - '    When I run "urn:acme:shop:operation:weigh" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "light":'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:42
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have a doc string after a step that ends with a colon
        fix: Write the value between two lines with """ after this step
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:weigh" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "light":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: A file with no scenario shows the operation that its name gives
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
            - urn: urn:acme:shop:operation:weigh
              input:
                - 'n: <count>'
              outputs:
                - name: heavy
                  valued: false
                - name: light
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
          shop.features/weigh.feature:
            - 'Feature: weigh'
      """
    Then the output is "result":
      """
      - place: shop.features/weigh.feature:1
        rule: urn:urn-smith:scenario-checking:rule:scenario-shape
        message: Must have a scenario
        fix: Add a scenario to the file, in the form of the example
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:weigh" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "heavy"'
      """

  Scenario: Two operations with the same output each need a scenario
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:add
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
            - urn: urn:acme:shop:operation:weigh
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/add.feature:
            - 'Feature: add'
            - ''
            - '  Scenario: A'
            - '    When I run "urn:acme:shop:operation:add" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.contract.yaml#/operations/weigh/outputs/0
        rule: urn:urn-smith:scenario-checking:rule:covered-output
        message: Must have a filled scenario that expects the output result
        fix: Add the scenario to shop.features/weigh.feature, with a value in place of each <...>
        example:
          - 'Scenario: weigh gives result'
          - '  When I run "urn:acme:shop:operation:weigh" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "result":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: A failed run of one operation covers no output of another
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:add
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
            - urn: urn:acme:shop:operation:weigh
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions:
            - urn:acme:shop:operation:add
            - urn:acme:shop:operation:weigh
          checks: []
        texts:
          shop.features/add.feature:
            - 'Feature: add'
            - ''
            - '  Scenario: A'
            - '    When I run "urn:acme:shop:operation:add" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      true'
            - '      """'
            - ''
            - '  Scenario: B'
            - '    When I run "urn:acme:shop:operation:add" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the run fails'
            - ''
            - '  Scenario: C'
            - '    When I run "urn:acme:shop:operation:add" with:'
            - '      """'
            - '      n: 2'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      false'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.contract.yaml#/operations/weigh
        rule: urn:urn-smith:scenario-checking:rule:covered-condition
        message: Must have a filled scenario that expects true and one that expects false
        fix: Add the scenario to shop.features/weigh.feature, with an input in place of each <...>
        example:
          - 'Scenario: weigh gives true'
          - '  When I run "urn:acme:shop:operation:weigh" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "result":'
          - '    """'
          - '    true'
          - '    """'
          - ''
          - 'Scenario: weigh gives false'
          - '  When I run "urn:acme:shop:operation:weigh" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "result":'
          - '    """'
          - '    false'
          - '    """'
      """

  Scenario: A doc string after a refused input is a wrong step
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: I'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the input is refused by "urn:acme:shop:rule:even"'
            - '      """'
            - '      4'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:26
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must be one of the eight steps
        fix: Write the line as one of the allowed steps
        found: '"""'
        allowed: 'When I run "<operation URN>" with: | When I check a "<definition URN>" with: | Then the output is "<output>": | Then the output is "<output>" | Then the input is refused by "<rule URN>" | Then the value is refused by "<rule URN>" | Then the run fails | Then the run fails with the reason "<reason>"'
      """

  Scenario: A doc string after a refused value is a wrong step
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: V'
            - '    When I check a "urn:acme:shop:definition:amount" with:'
            - '      """'
            - '      1.5'
            - '      """'
            - '    Then the value is refused by "urn:acme:shop:rule:even"'
            - '      """'
            - '      4'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:26
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must be one of the eight steps
        fix: Write the line as one of the allowed steps
        found: '"""'
        allowed: 'When I run "<operation URN>" with: | When I check a "<definition URN>" with: | Then the output is "<output>": | Then the output is "<output>" | Then the input is refused by "<rule URN>" | Then the value is refused by "<rule URN>" | Then the run fails | Then the run fails with the reason "<reason>"'
      """

  Scenario: A doc string after a failed run is a wrong step
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: F'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the run fails'
            - '      """'
            - '      4'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:26
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must be one of the eight steps
        fix: Write the line as one of the allowed steps
        found: '"""'
        allowed: 'When I run "<operation URN>" with: | When I check a "<definition URN>" with: | Then the output is "<output>": | Then the output is "<output>" | Then the input is refused by "<rule URN>" | Then the value is refused by "<rule URN>" | Then the run fails | Then the run fails with the reason "<reason>"'
      """

  Scenario: An output whose name is blank breaks the rule of the name
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: B'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is " "'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:20
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must match [^\n\r]*[^ \t\n\r][^\n\r]*
        fix: Change the text so that all of it matches [^\n\r]*[^ \t\n\r][^\n\r]*
      """

  Scenario: A step before the first scenario is part of the description
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - '    When I runs it'
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A doc string with no line between its quotes is empty
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: Hole'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:21
        rule: urn:urn-smith:scenario-checking:rule:filled-input
        message: Must have an input or a value, not an empty doc string
        fix: Write the input or the value as YAML in the doc string
        found: an empty doc string
        example:
          - 'Scenario: <what this scenario shows>'
          - '  When I run "urn:acme:shop:operation:price" with:'
          - '    """'
          - '    amount: <amount>'
          - '    member: <boolean>'
          - '    """'
          - '  Then the output is "cost":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: A condition with no scenario needs one that gives true and one that gives false
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:is-member
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions:
            - urn:acme:shop:operation:is-member
          checks:
            - urn:acme:shop:operation:is-member
        texts: {}
      """
    Then the output is "result":
      """
      - place: shop.contract.yaml#/operations/is-member
        rule: urn:urn-smith:scenario-checking:rule:covered-condition
        message: Must have a filled scenario that expects true and one that expects false
        fix: Add the scenario to shop.features/is-member.feature, with an input in place of each <...>
        example:
          - 'Scenario: is-member gives true'
          - '  When I run "urn:acme:shop:operation:is-member" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "result":'
          - '    """'
          - '    true'
          - '    """'
          - ''
          - 'Scenario: is-member gives false'
          - '  When I run "urn:acme:shop:operation:is-member" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "result":'
          - '    """'
          - '    false'
          - '    """'
      """

  Scenario: A condition with only true needs a scenario that gives false
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:is-member
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions:
            - urn:acme:shop:operation:is-member
          checks:
            - urn:acme:shop:operation:is-member
        texts:
          shop.features/is-member.feature:
            - 'Feature: is-member'
            - ''
            - '  Scenario: Gives true'
            - '    When I run "urn:acme:shop:operation:is-member" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      true'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.contract.yaml#/operations/is-member
        rule: urn:urn-smith:scenario-checking:rule:covered-condition
        message: Must have a filled scenario that expects false
        fix: Add the scenario to shop.features/is-member.feature, with an input in place of each <...>
        example:
          - 'Scenario: is-member gives false'
          - '  When I run "urn:acme:shop:operation:is-member" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "result":'
          - '    """'
          - '    false'
          - '    """'
      """

  Scenario: A condition with only false needs a scenario that gives true
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:is-member
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions:
            - urn:acme:shop:operation:is-member
          checks:
            - urn:acme:shop:operation:is-member
        texts:
          shop.features/is-member.feature:
            - 'Feature: is-member'
            - ''
            - '  Scenario: Gives false'
            - '    When I run "urn:acme:shop:operation:is-member" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      false'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.contract.yaml#/operations/is-member
        rule: urn:urn-smith:scenario-checking:rule:covered-condition
        message: Must have a filled scenario that expects true
        fix: Add the scenario to shop.features/is-member.feature, with an input in place of each <...>
        example:
          - 'Scenario: is-member gives true'
          - '  When I run "urn:acme:shop:operation:is-member" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "result":'
          - '    """'
          - '    true'
          - '    """'
      """

  Scenario: A condition with both answers has no gap
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:is-member
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions:
            - urn:acme:shop:operation:is-member
          checks:
            - urn:acme:shop:operation:is-member
        texts:
          shop.features/is-member.feature:
            - 'Feature: is-member'
            - ''
            - '  Scenario: Gives false'
            - '    When I run "urn:acme:shop:operation:is-member" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      false'
            - '      """'
            - ''
            - '  Scenario: Gives true'
            - '    When I run "urn:acme:shop:operation:is-member" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      true'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An answer in quotes is a text, and covers no condition
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:is-member
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions:
            - urn:acme:shop:operation:is-member
          checks:
            - urn:acme:shop:operation:is-member
        texts:
          shop.features/is-member.feature:
            - 'Feature: is-member'
            - ''
            - '  Scenario: Gives "true"'
            - '    When I run "urn:acme:shop:operation:is-member" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      "true"'
            - '      """'
            - ''
            - '  Scenario: Gives false'
            - '    When I run "urn:acme:shop:operation:is-member" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      false'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.contract.yaml#/operations/is-member
        rule: urn:urn-smith:scenario-checking:rule:covered-condition
        message: Must have a filled scenario that expects true
        fix: Add the scenario to shop.features/is-member.feature, with an input in place of each <...>
        example:
          - 'Scenario: is-member gives true'
          - '  When I run "urn:acme:shop:operation:is-member" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "result":'
          - '    """'
          - '    true'
          - '    """'
      """

  Scenario: A rule with no scenario that it refuses is a gap, and the output of its check is not
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:even-check
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules:
            - urn: urn:acme:shop:rule:even
              check: urn:acme:shop:operation:even-check
              definition: urn:acme:shop:definition:amount
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks:
            - urn:acme:shop:operation:even-check
        texts: {}
      """
    Then the output is "result":
      """
      - place: shop.contract.yaml#/rules/even
        rule: urn:urn-smith:scenario-checking:rule:covered-rule
        message: Must have a filled scenario that the rule refuses
        fix: Add the scenario to a feature file in shop.features, with a value that the rule refuses
        example:
          - 'Scenario: even refuses a value'
          - '  When I check a "urn:acme:shop:definition:amount" with:'
          - '    """'
          - '    <a value that the rule refuses>'
          - '    """'
          - '  Then the value is refused by "urn:acme:shop:rule:even"'
      """

  Scenario: A rule that no definition uses gets no example
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:even-check
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules:
            - urn: urn:acme:shop:rule:even
              check: urn:acme:shop:operation:even-check
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks:
            - urn:acme:shop:operation:even-check
        texts: {}
      """
    Then the output is "result":
      """
      - place: shop.contract.yaml#/rules/even
        rule: urn:urn-smith:scenario-checking:rule:covered-rule
        message: Must have a filled scenario that the rule refuses
        fix: Add a scenario with a value or an input that the rule refuses, or one in which its check gives false
      """

  Scenario: A rule with no check needs no scenario
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:even-check
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules:
            - urn: urn:acme:shop:rule:even
              check: none
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks:
            - urn:acme:shop:operation:even-check
        texts: {}
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A refused value covers the rule
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:even-check
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules:
            - urn: urn:acme:shop:rule:even
              check: urn:acme:shop:operation:even-check
              definition: urn:acme:shop:definition:amount
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks:
            - urn:acme:shop:operation:even-check
        texts:
          shop.features/even-check.feature:
            - 'Feature: even-check'
            - ''
            - '  Scenario: R'
            - '    When I check a "urn:acme:shop:definition:amount" with:'
            - '      """'
            - '      1.5'
            - '      """'
            - '    Then the value is refused by "urn:acme:shop:rule:even"'
            - ''
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A refused input covers the rule
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:even-check
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used:
            - urn: urn:acme:shop:operation:price
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          definitions:
            - urn:acme:shop:definition:amount
          rules:
            - urn: urn:acme:shop:rule:even
              check: urn:acme:shop:operation:even-check
              definition: urn:acme:shop:definition:amount
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks:
            - urn:acme:shop:operation:even-check
        texts:
          shop.features/even-check.feature:
            - 'Feature: even-check'
            - ''
            - '  Scenario: R'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the input is refused by "urn:acme:shop:rule:even"'
            - ''
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A check that gives false covers the rule
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:even-check
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules:
            - urn: urn:acme:shop:rule:even
              check: urn:acme:shop:operation:even-check
              definition: urn:acme:shop:definition:amount
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks:
            - urn:acme:shop:operation:even-check
        texts:
          shop.features/even-check.feature:
            - 'Feature: even-check'
            - ''
            - '  Scenario: F'
            - '    When I run "urn:acme:shop:operation:even-check" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      false'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A check that gives only true does not cover the rule
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:even-check
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules:
            - urn: urn:acme:shop:rule:even
              check: urn:acme:shop:operation:even-check
              definition: urn:acme:shop:definition:amount
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks:
            - urn:acme:shop:operation:even-check
        texts:
          shop.features/even-check.feature:
            - 'Feature: even-check'
            - ''
            - '  Scenario: T'
            - '    When I run "urn:acme:shop:operation:even-check" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      true'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.contract.yaml#/rules/even
        rule: urn:urn-smith:scenario-checking:rule:covered-rule
        message: Must have a filled scenario that the rule refuses
        fix: Add the scenario to a feature file in shop.features, with a value that the rule refuses
        example:
          - 'Scenario: even refuses a value'
          - '  When I check a "urn:acme:shop:definition:amount" with:'
          - '    """'
          - '    <a value that the rule refuses>'
          - '    """'
          - '  Then the value is refused by "urn:acme:shop:rule:even"'
      """

  Scenario: A check that is also a condition gives the gap of the condition and the gap of the rule
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:even-check
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules:
            - urn: urn:acme:shop:rule:even
              check: urn:acme:shop:operation:even-check
              definition: urn:acme:shop:definition:amount
          refusals:
            - urn:acme:shop:rule:even
          conditions:
            - urn:acme:shop:operation:even-check
          checks:
            - urn:acme:shop:operation:even-check
        texts: {}
      """
    Then the output is "result":
      """
      - place: shop.contract.yaml#/operations/even-check
        rule: urn:urn-smith:scenario-checking:rule:covered-condition
        message: Must have a filled scenario that expects true and one that expects false
        fix: Add the scenario to shop.features/even-check.feature, with an input in place of each <...>
        example:
          - 'Scenario: even-check gives true'
          - '  When I run "urn:acme:shop:operation:even-check" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "result":'
          - '    """'
          - '    true'
          - '    """'
          - ''
          - 'Scenario: even-check gives false'
          - '  When I run "urn:acme:shop:operation:even-check" with:'
          - '    """'
          - '    n: <count>'
          - '    """'
          - '  Then the output is "result":'
          - '    """'
          - '    false'
          - '    """'
      - place: shop.contract.yaml#/rules/even
        rule: urn:urn-smith:scenario-checking:rule:covered-rule
        message: Must have a filled scenario that the rule refuses
        fix: Add the scenario to a feature file in shop.features, with a value that the rule refuses
        example:
          - 'Scenario: even refuses a value'
          - '  When I check a "urn:acme:shop:definition:amount" with:'
          - '    """'
          - '    <a value that the rule refuses>'
          - '    """'
          - '  Then the value is refused by "urn:acme:shop:rule:even"'
      """

  Scenario: Each transition that a lifecycle lists has a scenario, so nothing is wrong
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:open-door
              input:
                - 'name: <string>'
                - 'status: <status>'
                - 'lock: <lock>'
              outputs:
                - name: stuck
                  valued: false
                - name: refused
                  valued: false
                - name: done
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: done
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                      to:
                        - open
            - urn: urn:acme:doors:operation:turn-key
              input:
                - 'door: <door>'
                - 'key: <string>'
              outputs:
                - name: jammed
                  valued: true
                - name: done
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:lock
                  output: jammed
                  property: lock
                  states:
                    - locked
                    - unlocked
                  holder: door
                  transitions:
                    - from:
                        - locked
                      to:
                        - unlocked
                    - from:
                        - unlocked
                      to:
                        - locked
                - lifecycle: urn:acme:doors:lifecycle:lock
                  output: done
                  property: lock
                  states:
                    - locked
                    - unlocked
                  holder: door
                  transitions:
                    - from:
                        - locked
                      to:
                        - unlocked
                    - from:
                        - unlocked
                      to:
                        - locked
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/open-door.feature:
            - 'Feature: open-door'
            - ''
            - '  Scenario: A closed door opens'
            - '    When I run "urn:acme:doors:operation:open-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "done":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - ''
            - '  Scenario: An open door'
            - '    When I run "urn:acme:doors:operation:open-door" with:'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "refused"'
            - ''
            - '  Scenario: A stuck door'
            - '    When I run "urn:acme:doors:operation:open-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "stuck"'
            - ''
          doors.features/turn-key.feature:
            - 'Feature: turn-key'
            - ''
            - '  Scenario: A locked door'
            - '    When I run "urn:acme:doors:operation:turn-key" with:'
            - '      """'
            - '      door:'
            - '        name: front'
            - '        status: open'
            - '        lock: locked'
            - '      key: a'
            - '      """'
            - '    Then the output is "done":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: unlocked'
            - '      """'
            - ''
            - '  Scenario: An unlocked door that jams'
            - '    When I run "urn:acme:doors:operation:turn-key" with:'
            - '      """'
            - '      door:'
            - '        name: front'
            - '        status: open'
            - '        lock: unlocked'
            - '      key: a'
            - '      """'
            - '    Then the output is "jammed":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A scenario that expects a new state that the lifecycle does not list is refused
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:remove-door
              input:
                - 'name: <string>'
                - 'status: <status>'
                - 'lock: <lock>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                        - open
                      to:
                        - closed
                        - removed
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/remove-door.feature:
            - 'Feature: remove-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - ''
            - '  Scenario: An open door'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: removed'
            - '      lock: locked'
            - '      """'
            - ''
            - '  Scenario: A closed door again'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: doors.features/remove-door.feature:10
        rule: urn:urn-smith:scenario-checking:rule:listed-transition
        message: Must not lead from closed to open, because the lifecycle status lists only closed or open to closed or removed
        fix: Write closed or removed as status in the Then step, or add open to the to list of remove-door when the contract must allow it
      """

  Scenario: A scenario that starts from a state that the operation must refuse gets the outputs to expect
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:open-door
              input:
                - 'name: <string>'
                - 'status: <status>'
                - 'lock: <lock>'
              outputs:
                - name: stuck
                  valued: false
                - name: refused
                  valued: false
                - name: done
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: done
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                      to:
                        - open
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/open-door.feature:
            - 'Feature: open-door'
            - ''
            - '  Scenario: A closed door opens'
            - '    When I run "urn:acme:doors:operation:open-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "done":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - ''
            - '  Scenario: An open door'
            - '    When I run "urn:acme:doors:operation:open-door" with:'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "refused"'
            - ''
            - '  Scenario: A stuck door'
            - '    When I run "urn:acme:doors:operation:open-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "stuck"'
            - ''
            - '  Scenario: A removed door opens'
            - '    When I run "urn:acme:doors:operation:open-door" with:'
            - '      """'
            - '      name: front'
            - '      status: removed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "done":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: doors.features/open-door.feature:42
        rule: urn:urn-smith:scenario-checking:rule:listed-transition
        message: Must not lead from removed to open, because the lifecycle status lists only closed to open
        fix: Expect the output stuck or refused, or change status in the When step to closed, or add removed to a from list of open-door when the contract must allow it
      """

  Scenario: A scenario that starts from a state that is not listed gets the states to start from when no other output exists
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:remove-door
              input:
                - 'name: <string>'
                - 'status: <status>'
                - 'lock: <lock>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                        - open
                      to:
                        - closed
                        - removed
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/remove-door.feature:
            - 'Feature: remove-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: removed'
            - '      lock: locked'
            - '      """'
            - ''
            - '  Scenario: An open door'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - ''
            - '  Scenario: A removed door'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: removed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: doors.features/remove-door.feature:38
        rule: urn:urn-smith:scenario-checking:rule:listed-transition
        message: Must not lead from removed to closed, because the lifecycle status lists only closed or open to closed or removed
        fix: Change status in the When step to closed or open, or add removed to a from list of remove-door when the contract must allow it
      """

  Scenario: An operation that the lifecycle does not list keeps the state
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:paint-door
              input:
                - 'name: <string>'
                - 'status: <status>'
                - 'lock: <lock>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions: []
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/paint-door.feature:
            - 'Feature: paint-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:paint-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - ''
            - '  Scenario: An open door'
            - '    When I run "urn:acme:doors:operation:paint-door" with:'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: doors.features/paint-door.feature:24
        rule: urn:urn-smith:scenario-checking:rule:listed-transition
        message: Must not lead from open to closed, because the lifecycle status lists no transition of paint-door
        fix: Write open as status in the Then step, or add paint-door to transitions in the lifecycle when the contract must allow it
      """

  Scenario: A new value starts in an initial state
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:make-door
              input:
                - 'name: <string>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  initial:
                    - closed
                    - open
                  transitions: []
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/make-door.feature:
            - 'Feature: make-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:make-door" with:'
            - '      """'
            - '      name: front'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - ''
            - '  Scenario: A removed door'
            - '    When I run "urn:acme:doors:operation:make-door" with:'
            - '      """'
            - '      name: front'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: removed'
            - '      lock: locked'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: doors.features/make-door.feature:20
        rule: urn:urn-smith:scenario-checking:rule:listed-transition
        message: Must not start in removed, because the lifecycle status starts in closed or open
        fix: Write closed or open as status in the Then step, or add removed to initial in the lifecycle when the contract must allow it
      """

  Scenario: The state of a value in a property of the input is compared too, also for an operation of a contract that this one uses
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations: []
          used:
            - urn: urn:acme:doors:operation:turn-key
              input:
                - 'door: <door>'
                - 'key: <string>'
              outputs:
                - name: jammed
                  valued: true
                - name: done
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:lock
                  output: jammed
                  property: lock
                  states:
                    - locked
                    - unlocked
                  holder: door
                  transitions:
                    - from:
                        - locked
                      to:
                        - unlocked
                    - from:
                        - unlocked
                      to:
                        - locked
                - lifecycle: urn:acme:doors:lifecycle:lock
                  output: done
                  property: lock
                  states:
                    - locked
                    - unlocked
                  holder: door
                  transitions:
                    - from:
                        - locked
                      to:
                        - unlocked
                    - from:
                        - unlocked
                      to:
                        - locked
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/turn-key.feature:
            - 'Feature: turn-key'
            - ''
            - '  Scenario: A locked door stays locked'
            - '    When I run "urn:acme:doors:operation:turn-key" with:'
            - '      """'
            - '      door:'
            - '        name: front'
            - '        status: open'
            - '        lock: locked'
            - '      key: a'
            - '      """'
            - '    Then the output is "done":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: doors.features/turn-key.feature:12
        rule: urn:urn-smith:scenario-checking:rule:listed-transition
        message: Must not lead from locked to locked, because the lifecycle lock lists only locked to unlocked, and unlocked to locked
        fix: Write unlocked as lock in the Then step, or add locked to the to list of turn-key when the contract must allow it
      """

  Scenario: A state that is not one of the choices waits for the check of the value
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:open-door
              input:
                - 'name: <string>'
                - 'status: <status>'
                - 'lock: <lock>'
              outputs:
                - name: stuck
                  valued: false
                - name: refused
                  valued: false
                - name: done
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: done
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                      to:
                        - open
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/open-door.feature:
            - 'Feature: open-door'
            - ''
            - '  Scenario: A closed door opens'
            - '    When I run "urn:acme:doors:operation:open-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "done":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - ''
            - '  Scenario: An open door'
            - '    When I run "urn:acme:doors:operation:open-door" with:'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "refused"'
            - ''
            - '  Scenario: A stuck door'
            - '    When I run "urn:acme:doors:operation:open-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "stuck"'
            - ''
            - '  Scenario: A door that is ajar'
            - '    When I run "urn:acme:doors:operation:open-door" with:'
            - '      """'
            - '      name: front'
            - '      status: ajar'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "done":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - ''
            - '  Scenario: A door that goes ajar'
            - '    When I run "urn:acme:doors:operation:open-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "done":'
            - '      """'
            - '      name: front'
            - '      status: ajar'
            - '      lock: locked'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Each state with no scenario gets an example, with the state in the input
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:remove-door
              input:
                - 'name: <string>'
                - 'status: <status>'
                - 'lock: <lock>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                        - open
                      to:
                        - closed
                        - removed
            - urn: urn:acme:doors:operation:turn-key
              input:
                - 'door: <door>'
                - 'key: <string>'
              outputs:
                - name: jammed
                  valued: true
                - name: done
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:lock
                  output: jammed
                  property: lock
                  states:
                    - locked
                    - unlocked
                  holder: door
                  transitions:
                    - from:
                        - locked
                      to:
                        - unlocked
                    - from:
                        - unlocked
                      to:
                        - locked
                - lifecycle: urn:acme:doors:lifecycle:lock
                  output: done
                  property: lock
                  states:
                    - locked
                    - unlocked
                  holder: door
                  transitions:
                    - from:
                        - locked
                      to:
                        - unlocked
                    - from:
                        - unlocked
                      to:
                        - locked
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/turn-key.feature:
            - 'Feature: turn-key'
            - ''
            - '  Scenario: A locked door'
            - '    When I run "urn:acme:doors:operation:turn-key" with:'
            - '      """'
            - '      door:'
            - '        name: front'
            - '        status: open'
            - '        lock: locked'
            - '      key: a'
            - '      """'
            - '    Then the output is "done":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: unlocked'
            - '      """'
            - ''
            - '  Scenario: A locked door that jams'
            - '    When I run "urn:acme:doors:operation:turn-key" with:'
            - '      """'
            - '      door:'
            - '        name: front'
            - '        status: open'
            - '        lock: locked'
            - '      key: a'
            - '      """'
            - '    Then the output is "jammed":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: unlocked'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: doors.contract.yaml#/operations/remove-door
        rule: urn:urn-smith:scenario-checking:rule:covered-transition
        message: Must have a filled scenario that leads from the status closed, and one from open
        fix: Add the scenario to doors.features/remove-door.feature, with a value in place of each <...>
        example:
          - 'Scenario: remove-door gives result from closed'
          - '  When I run "urn:acme:doors:operation:remove-door" with:'
          - '    """'
          - '    name: <string>'
          - '    status: closed'
          - '    lock: <lock>'
          - '    """'
          - '  Then the output is "result":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
          - ''
          - 'Scenario: remove-door gives result from open'
          - '  When I run "urn:acme:doors:operation:remove-door" with:'
          - '    """'
          - '    name: <string>'
          - '    status: open'
          - '    lock: <lock>'
          - '    """'
          - '  Then the output is "result":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      - place: doors.contract.yaml#/operations/turn-key
        rule: urn:urn-smith:scenario-checking:rule:covered-transition
        message: Must have a filled scenario that leads from the lock unlocked
        fix: Add the scenario to doors.features/turn-key.feature, with a value in place of each <...>
        example:
          - 'Scenario: turn-key gives jammed from unlocked'
          - '  When I run "urn:acme:doors:operation:turn-key" with:'
          - '    """'
          - '    door: <a value with lock unlocked>'
          - '    key: <string>'
          - '    """'
          - '  Then the output is "jammed":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: An operation of two lifecycles needs a scenario for each state of both
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:open-door
              input:
                - 'name: <string>'
                - 'status: <status>'
                - 'lock: <lock>'
              outputs:
                - name: done
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: done
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                      to:
                        - open
                - lifecycle: urn:acme:doors:lifecycle:lock
                  output: done
                  property: lock
                  states:
                    - locked
                    - unlocked
                  transitions:
                    - from:
                        - unlocked
                      to:
                        - unlocked
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/open-door.feature:
            - 'Feature: open-door'
            - ''
            - '  Scenario: A locked door'
            - '    When I run "urn:acme:doors:operation:open-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "stuck"'
            - ''
      """
    Then the output is "result":
      """
      - place: doors.contract.yaml#/operations/open-door
        rule: urn:urn-smith:scenario-checking:rule:covered-transition
        message: Must have a filled scenario that leads from the status closed
        fix: Add the scenario to doors.features/open-door.feature, with a value in place of each <...>
        example:
          - 'Scenario: open-door gives done from closed'
          - '  When I run "urn:acme:doors:operation:open-door" with:'
          - '    """'
          - '    name: <string>'
          - '    status: closed'
          - '    lock: <lock>'
          - '    """'
          - '  Then the output is "done":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      - place: doors.contract.yaml#/operations/open-door
        rule: urn:urn-smith:scenario-checking:rule:covered-transition
        message: Must have a filled scenario that leads from the lock unlocked
        fix: Add the scenario to doors.features/open-door.feature, with a value in place of each <...>
        example:
          - 'Scenario: open-door gives done from unlocked'
          - '  When I run "urn:acme:doors:operation:open-door" with:'
          - '    """'
          - '    name: <string>'
          - '    status: <status>'
          - '    lock: unlocked'
          - '    """'
          - '  Then the output is "done":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: An output with no value covers no transition
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:open-door
              input:
                - 'name: <string>'
                - 'status: <status>'
                - 'lock: <lock>'
              outputs:
                - name: stuck
                  valued: false
                - name: refused
                  valued: false
                - name: done
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: done
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                      to:
                        - open
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/open-door.feature:
            - 'Feature: open-door'
            - ''
            - '  Scenario: A stuck door'
            - '    When I run "urn:acme:doors:operation:open-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "stuck"'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:open-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "refused"'
            - ''
      """
    Then the output is "result":
      """
      - place: doors.contract.yaml#/operations/open-door
        rule: urn:urn-smith:scenario-checking:rule:covered-transition
        message: Must have a filled scenario that leads from the status closed
        fix: Add the scenario to doors.features/open-door.feature, with a value in place of each <...>
        example:
          - 'Scenario: open-door gives done from closed'
          - '  When I run "urn:acme:doors:operation:open-door" with:'
          - '    """'
          - '    name: <string>'
          - '    status: closed'
          - '    lock: <lock>'
          - '    """'
          - '  Then the output is "done":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: An output with a state that no transition can change, or with no state, still needs its own scenario
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:open-door
              input:
                - 'name: <string>'
                - 'status: <status>'
                - 'lock: <lock>'
              outputs:
                - name: stuck
                  valued: false
                - name: refused
                  valued: false
                - name: done
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: done
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                      to:
                        - open
            - urn: urn:acme:doors:operation:paint-door
              input:
                - 'name: <string>'
                - 'status: <status>'
                - 'lock: <lock>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions: []
            - urn: urn:acme:doors:operation:make-door
              input:
                - 'name: <string>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  initial:
                    - closed
                    - open
                  transitions: []
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/open-door.feature:
            - 'Feature: open-door'
            - ''
            - '  Scenario: A closed door opens'
            - '    When I run "urn:acme:doors:operation:open-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "done":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: doors.contract.yaml#/operations/open-door/outputs/0
        rule: urn:urn-smith:scenario-checking:rule:covered-output
        message: Must have a filled scenario that expects the output stuck
        fix: Add the scenario to doors.features/open-door.feature, with a value in place of each <...>
        example:
          - 'Scenario: open-door gives stuck'
          - '  When I run "urn:acme:doors:operation:open-door" with:'
          - '    """'
          - '    name: <string>'
          - '    status: <status>'
          - '    lock: <lock>'
          - '    """'
          - '  Then the output is "stuck"'
      - place: doors.contract.yaml#/operations/open-door/outputs/1
        rule: urn:urn-smith:scenario-checking:rule:covered-output
        message: Must have a filled scenario that expects the output refused
        fix: Add the scenario to doors.features/open-door.feature, with a value in place of each <...>
        example:
          - 'Scenario: open-door gives refused'
          - '  When I run "urn:acme:doors:operation:open-door" with:'
          - '    """'
          - '    name: <string>'
          - '    status: <status>'
          - '    lock: <lock>'
          - '    """'
          - '  Then the output is "refused"'
      - place: doors.contract.yaml#/operations/paint-door/outputs/0
        rule: urn:urn-smith:scenario-checking:rule:covered-output
        message: Must have a filled scenario that expects the output result
        fix: Add the scenario to doors.features/paint-door.feature, with a value in place of each <...>
        example:
          - 'Scenario: paint-door gives result'
          - '  When I run "urn:acme:doors:operation:paint-door" with:'
          - '    """'
          - '    name: <string>'
          - '    status: <status>'
          - '    lock: <lock>'
          - '    """'
          - '  Then the output is "result":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      - place: doors.contract.yaml#/operations/make-door/outputs/0
        rule: urn:urn-smith:scenario-checking:rule:covered-output
        message: Must have a filled scenario that expects the output result
        fix: Add the scenario to doors.features/make-door.feature, with a value in place of each <...>
        example:
          - 'Scenario: make-door gives result'
          - '  When I run "urn:acme:doors:operation:make-door" with:'
          - '    """'
          - '    name: <string>'
          - '    """'
          - '  Then the output is "result":'
          - '    """'
          - '    <the value that the contract says>'
          - '    """'
      """

  Scenario: Only the outputs that do not give the subject back are outputs to expect
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:nudge-door
              input:
                - 'name: <string>'
                - 'status: <status>'
                - 'lock: <lock>'
              outputs:
                - name: jammed
                  valued: true
                - name: refused
                  valued: false
                - name: done
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: jammed
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                      to:
                        - open
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: done
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                      to:
                        - open
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/nudge-door.feature:
            - 'Feature: nudge-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:nudge-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "done":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - ''
            - '  Scenario: A closed door that jams'
            - '    When I run "urn:acme:doors:operation:nudge-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "jammed":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - ''
            - '  Scenario: A closed door that stays'
            - '    When I run "urn:acme:doors:operation:nudge-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "refused"'
            - ''
            - '  Scenario: A removed door'
            - '    When I run "urn:acme:doors:operation:nudge-door" with:'
            - '      """'
            - '      name: front'
            - '      status: removed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "done":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: doors.features/nudge-door.feature:47
        rule: urn:urn-smith:scenario-checking:rule:listed-transition
        message: Must not lead from removed to open, because the lifecycle status lists only closed to open
        fix: Expect the output refused, or change status in the When step to closed, or add removed to a from list of nudge-door when the contract must allow it
      """

  Scenario: An operation of the contract that does not exist gets no operation of the core
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used:
            - urn: urn:urn-smith:core:operation:add-days
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Runs price'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Runs tomorrow'
            - '    When I run "urn:acme:shop:operation:tomorrow" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:14
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must name an operation that exists
        fix: Write one of the allowed names, or delete this scenario when the contract no longer has the operation
        found: urn:acme:shop:operation:tomorrow
        allowed: urn:acme:shop:operation:price
      """

  Scenario: An operation of the core that does not exist gets the nearest operation of the core
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used:
            - urn: urn:urn-smith:core:operation:add-days
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Runs price'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Runs add-day'
            - '    When I run "urn:urn-smith:core:operation:add-day" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:14
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must name an operation that exists
        fix: Write urn:urn-smith:core:operation:add-days in place of urn:urn-smith:core:operation:add-day, or delete this scenario when the contract no longer has the operation
        found: urn:urn-smith:core:operation:add-day
      """

  Scenario: A contract with no operations gets each operation of the core
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations: []
          used:
            - urn: urn:urn-smith:core:operation:add-days
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Runs tomorrow'
            - '    When I run "urn:acme:shop:operation:tomorrow" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:4
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must name an operation that exists
        fix: Write one of the allowed names, or delete this scenario when the contract no longer has the operation
        found: urn:acme:shop:operation:tomorrow
        allowed: urn:urn-smith:core:operation:add-days
      """

  Scenario: A short name is no typo of another short name that starts with another letter
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:day
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Runs day'
            - '    When I run "urn:acme:shop:operation:day" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Runs pay'
            - '    When I run "urn:acme:shop:operation:pay" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:14
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must name an operation that exists
        fix: Write one of the allowed names, or delete this scenario when the contract no longer has the operation
        found: urn:acme:shop:operation:pay
        allowed: urn:acme:shop:operation:day
      """

  Scenario: A short name is a typo of a longer name with another first letter
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:many
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Runs many'
            - '    When I run "urn:acme:shop:operation:many" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Runs any'
            - '    When I run "urn:acme:shop:operation:any" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:14
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must name an operation that exists
        fix: Write urn:acme:shop:operation:many in place of urn:acme:shop:operation:any, or delete this scenario when the contract no longer has the operation
        found: urn:acme:shop:operation:any
      """

  Scenario: A longer name is a typo of a short name with another first letter
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:day
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Runs day'
            - '    When I run "urn:acme:shop:operation:day" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Runs xday'
            - '    When I run "urn:acme:shop:operation:xday" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:14
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must name an operation that exists
        fix: Write urn:acme:shop:operation:day in place of urn:acme:shop:operation:xday, or delete this scenario when the contract no longer has the operation
        found: urn:acme:shop:operation:xday
      """

  Scenario: A short name is a typo of another short name with the same first letter
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:day
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Runs day'
            - '    When I run "urn:acme:shop:operation:day" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Runs dax'
            - '    When I run "urn:acme:shop:operation:dax" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:14
        rule: urn:urn-smith:scenario-checking:rule:known-step
        message: Must name an operation that exists
        fix: Write urn:acme:shop:operation:day in place of urn:acme:shop:operation:dax, or delete this scenario when the contract no longer has the operation
        found: urn:acme:shop:operation:dax
      """

  Scenario: A state in a to list that no scenario gives breaks the rule
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:remove-door
              input:
                - 'name: <string>'
                - 'status: <status>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                      to:
                        - removed
                    - from:
                        - open
                      to:
                        - closed
                        - removed
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/remove-door.feature:
            - 'Feature: remove-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: removed'
            - '      """'
            - ''
            - '  Scenario: An open door'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: removed'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: doors.contract.yaml#/operations/remove-door
        rule: urn:urn-smith:scenario-checking:rule:covered-state
        message: Must have a filled scenario that gives the status closed, which the lifecycle status lists here
        fix: Add a scenario that gives the state, or remove the state from this list when no operation gives it
      """

  Scenario: An initial state that no scenario gives breaks the rule
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:make-door
              input:
                - 'name: <string>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  initial:
                    - closed
                    - open
                    - removed
                  transitions: []
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/make-door.feature:
            - 'Feature: make-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:make-door" with:'
            - '      """'
            - '      name: front'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: doors.contract.yaml#/lifecycles/status/initial
        rule: urn:urn-smith:scenario-checking:rule:covered-state
        message: Must have a filled scenario that gives the status open, and one that gives removed, which the lifecycle status lists here
        fix: Add a scenario that gives the state, or remove the state from this list when no operation gives it
      """

  Scenario: Each lifecycle of an operation has its own states to give
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:remove-door
              input:
                - 'name: <string>'
                - 'status: <status>'
                - 'lock: <lock>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                      to:
                        - open
                        - removed
                - lifecycle: urn:acme:doors:lifecycle:lock
                  output: result
                  property: lock
                  states:
                    - locked
                    - unlocked
                  transitions:
                    - from:
                        - locked
                      to:
                        - locked
                        - unlocked
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/remove-door.feature:
            - 'Feature: remove-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: removed'
            - '      lock: locked'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: doors.contract.yaml#/operations/remove-door
        rule: urn:urn-smith:scenario-checking:rule:covered-state
        message: Must have a filled scenario that gives the status open, which the lifecycle status lists here
        fix: Add a scenario that gives the state, or remove the state from this list when no operation gives it
      - place: doors.contract.yaml#/operations/remove-door
        rule: urn:urn-smith:scenario-checking:rule:covered-state
        message: Must have a filled scenario that gives the lock unlocked, which the lifecycle lock lists here
        fix: Add a scenario that gives the state, or remove the state from this list when no operation gives it
      """

  Scenario: Each lifecycle has its own initial states
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:make-door
              input:
                - 'name: <string>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  initial:
                    - closed
                  transitions: []
                - lifecycle: urn:acme:doors:lifecycle:lock
                  output: result
                  property: lock
                  states:
                    - locked
                    - unlocked
                  initial:
                    - locked
                    - unlocked
                  transitions: []
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/make-door.feature:
            - 'Feature: make-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:make-door" with:'
            - '      """'
            - '      name: front'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: doors.contract.yaml#/lifecycles/lock/initial
        rule: urn:urn-smith:scenario-checking:rule:covered-state
        message: Must have a filled scenario that gives the lock unlocked, which the lifecycle lock lists here
        fix: Add a scenario that gives the state, or remove the state from this list when no operation gives it
      """

  Scenario: A limit that no scenario reaches breaks the rule
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: cards.contract.yaml
          operations:
            - urn: urn:acme:cards:operation:top-up
              input:
                - 'amount: <amount>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
          bounds:
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-most-bound
              bound: '2500'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path:
                    - 'amount'
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-least-bound
              bound: '0.5'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path:
                    - 'amount'
        texts:
          cards.features/top-up.feature:
            - 'Feature: top-up'
            - ''
            - '  Scenario: Top-up 1'
            - '    When I run "urn:acme:cards:operation:top-up" with:'
            - '      """'
            - '      amount: 1000'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Top-up 2'
            - '    When I run "urn:acme:cards:operation:top-up" with:'
            - '      """'
            - '      amount: 0.5'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: cards.contract.yaml#/definitions/amount
        rule: urn:urn-smith:scenario-checking:rule:covered-bound
        message: Must have a filled scenario whose input has the amount 2500, the most that the contract allows
        fix: Add a scenario of an operation that takes this number, with the number at this limit
      """

  Scenario: The least number needs a scenario too
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-features" with:
      """
      value:
        facts:
          contract: cards.contract.yaml
          operations:
            - urn: urn:acme:cards:operation:top-up
              input:
                - 'amount: <amount>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
          bounds:
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-most-bound
              bound: '2500'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path:
                    - 'amount'
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-least-bound
              bound: '0.5'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path:
                    - 'amount'
        texts:
          cards.features/top-up.feature:
            - 'Feature: top-up'
            - ''
            - '  Scenario: Top-up 1'
            - '    When I run "urn:acme:cards:operation:top-up" with:'
            - '      """'
            - '      amount: 2500'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      - place: cards.contract.yaml#/definitions/amount
        rule: urn:urn-smith:scenario-checking:rule:covered-bound
        message: Must have a filled scenario whose input has the amount 0.5, the least that the contract allows
        fix: Add a scenario of an operation that takes this number, with the number at this limit
      """
