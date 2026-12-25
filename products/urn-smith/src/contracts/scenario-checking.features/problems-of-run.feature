Feature: problems-of-run
  The problems that a run of a domain shows, each with its message, its fix and what the run gave.

  Scenario: A run with nothing to report has no problem
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: The first file that is not there gives the command that writes it
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built:
            - path: shop/shop.generated.ts
              present: true
            - path: shop/runtime.ts
              present: false
            - path: shop/core.generated.ts
              present: false
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/runtime.ts
        rule: urn:urn-smith:scenario-checking:rule:built-files-present
        message: Must have the files that build writes beside the contract
        fix: Run urn-smith build --out shop shop/shop.contract.yaml
        details: []
      """

  Scenario: Files that are there and that load give no problem
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built:
            - path: shop/shop.generated.ts
              present: true
          loads:
            - path: shop/shop.generated.ts
              present: true
              written: false
            - path: shop/shop.implementation.ts
              present: true
              written: true
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: The first built file that does not load gives its cause
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads:
            - path: shop/runtime.ts
              present: true
              written: false
            - path: shop/shop.generated.ts
              present: true
              written: false
              cause: |-
                Unexpected end of input
                at line 3
            - path: shop/core.generated.ts
              present: true
              written: false
              cause: later
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.generated.ts
        rule: urn:urn-smith:scenario-checking:rule:built-files-load
        message: Must load, so that the scenarios can run
        fix: Correct the cause below, then run urn-smith build again
        details:
          - '  cause: Unexpected end of input'
      """

  Scenario: An implementation that is not there
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads:
            - path: shop/shop.implementation.ts
              present: false
              written: true
              cause: There is no file
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.implementation.ts
        rule: urn:urn-smith:scenario-checking:rule:implementation-present
        message: Must have an implementation that writes each operation
        fix: Write each operation that is not written yet, or run urn-smith build to write the stub of the implementation
        details:
          - '  cause: There is no file'
      """

  Scenario: An implementation that does not load
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads:
            - path: shop/shop.implementation.ts
              present: true
              written: true
              cause: x is not defined
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.implementation.ts
        rule: urn:urn-smith:scenario-checking:rule:implementation-returns
        message: Must give an output, not throw
        fix: Write the operation in the implementation, or fix the error that it throws
        details:
          - '  cause: x is not defined'
      """

  Scenario: Operations that are not written get the names to write
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten:
            - path: shop/shop.implementation.ts
              operations:
                - urn:acme:shop:operation:price
                - urn:acme:shop:operation:is-free
            - path: shop/tax.implementation.ts
              operations:
                - urn:acme:tax:operation:rate-of
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.implementation.ts
        rule: urn:urn-smith:scenario-checking:rule:implementation-present
        message: Must have an implementation that writes each operation
        fix: Write price, isFree in the implementation
        found: 'not written: urn:acme:shop:operation:price, urn:acme:shop:operation:is-free'
        details: []
      - place: shop/tax.implementation.ts
        rule: urn:urn-smith:scenario-checking:rule:implementation-present
        message: Must have an implementation that writes each operation
        fix: Write rateOf in the implementation
        found: 'not written: urn:acme:tax:operation:rate-of'
        details: []
      """

  Scenario: A built file that is not there does not load
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads:
            - path: shop/tax.generated.ts
              present: false
              written: false
              cause: There is no file
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/tax.generated.ts
        rule: urn:urn-smith:scenario-checking:rule:built-files-load
        message: Must load, so that the scenarios can run
        fix: Correct the cause below, then run urn-smith build again
        details:
          - '  cause: There is no file'
      """

  Scenario: An output that is as expected passes
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '4'
              second:
                kind: gave
                result: '4'
            kept:
              numbers: []
              issues: []
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An output with a scale of its own is equal to the expected number
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4.0'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '4.00'
              second:
                kind: gave
                result: '4.00'
            kept:
              numbers: []
              issues: []
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Another number gives what the implementation gave
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '5'
              second:
                kind: gave
                result: '5'
            kept:
              numbers: []
              issues: []
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: 5'
      """

  Scenario: A difference inside a value gives its place
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '{ total: 4, lines: [1, 2] }'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '{ total: 4, lines: [1, 3] }'
              second:
                kind: gave
                result: '{ total: 4, lines: [1, 3] }'
            kept:
              numbers: []
              issues: []
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: { total: 4, lines: [1, 3] }'
          - '  at /lines/1: gave 3, expected 2'
      """

  Scenario: A key that is not there gives nothing at its place
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '{ total: 4, note: a }'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '{ total: 4 }'
              second:
                kind: gave
                result: '{ total: 4 }'
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '{ total: 4 }'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '{ total: 4, note: a }'
              second:
                kind: gave
                result: '{ total: 4, note: a }'
            kept:
              numbers: []
              issues: []
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: { total: 4 }'
          - '  at /note: gave nothing, expected "a"'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: { total: 4, note: "a" }'
          - '  at /note: gave "a", expected nothing'
      """

  Scenario: Two maps with the same keys in another order are equal
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '{ a: 1, b: x }'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '{ b: x, a: 1 }'
              second:
                kind: gave
                result: '{ b: x, a: 1 }'
            kept:
              numbers: []
              issues: []
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Values of other kinds are different
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: "'4'"
              second:
                kind: gave
                result: "'4'"
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: "'4'"
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '4'
              second:
                kind: gave
                result: '4'
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '[1]'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '{ 0: 1 }'
              second:
                kind: gave
                result: '{ 0: 1 }'
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '{ 0: 1 }'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '[1]'
              second:
                kind: gave
                result: '[1]'
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '{ a: 1 }'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: a
              second:
                kind: gave
                result: a
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: a
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '{ a: 1 }'
              second:
                kind: gave
                result: '{ a: 1 }'
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '{ a: 1 }'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '4'
              second:
                kind: gave
                result: '4'
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '{ a: 1 }'
              second:
                kind: gave
                result: '{ a: 1 }'
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: 'null'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '{ a: 1 }'
              second:
                kind: gave
                result: '{ a: 1 }'
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '{ a: 1 }'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: 'null'
              second:
                kind: gave
                result: 'null'
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '{}'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '[]'
              second:
                kind: gave
                result: '[]'
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '[]'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '{}'
              second:
                kind: gave
                result: '{}'
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: 'true'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: 'false'
              second:
                kind: gave
                result: 'false'
            kept:
              numbers: []
              issues: []
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: "4"'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: 4'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: { "0": 1 }'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: [1]'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: "a"'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: { a: 1 }'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: 4'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: { a: 1 }'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: { a: 1 }'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: null'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: []'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: {}'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: false'
      """

  Scenario: A key with other characters is in quotes
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '{}'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '{ ''a b'': "x\ny" }'
              second:
                kind: gave
                result: '{ ''a b'': "x\ny" }'
            kept:
              numbers: []
              issues: []
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: { "a b": "x\ny" }'
          - '  at /a b: gave "x\ny", expected nothing'
      """

  Scenario: A long value is cut after 500 characters
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '10000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'
              second:
                kind: gave
                result: '10000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '100000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'
              second:
                kind: gave
                result: '100000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'
            kept:
              numbers: []
              issues: []
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: 10000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: 10000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000…'
      """

  Scenario: Two calls with different outputs, one after the other
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '4'
              second:
                kind: gave
                result: '5'
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '4'
              second:
                kind: threw
                message: boom
                issues: []
                refused: false
                unwritten: false
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: threw
                message: a
                issues: []
                refused: false
                unwritten: false
              second:
                kind: threw
                message: b
                issues: []
                refused: false
                unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:same-output
        message: Must give the same output each time for the same input
        fix: Keep no value between calls, and put a value that the next call needs in the output
        details: []
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:same-output
        message: Must give the same output each time for the same input
        fix: Keep no value between calls, and put a value that the next call needs in the output
        details: []
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:same-output
        message: Must give the same output each time for the same input
        fix: Keep no value between calls, and put a value that the next call needs in the output
        details: []
      """

  Scenario: A scenario that test did not call passes when its values fit
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: fails
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: input-refused
                rule: urn:urn-smith:core:rule:at-least-bound
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An output of the implementation that breaks a rule
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '1'
              second:
                kind: gave
                result: '1'
            kept:
              numbers: []
              issues:
                - rule: urn:urn-smith:core:rule:at-least-bound
                  at: /total
                  message: Must be 2 or more
                  fix: Write 2 or more
                - rule: urn:acme:shop:rule:even
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '1'
              second:
                kind: gave
                result: '1'
            kept:
              numbers: []
              issues:
                - rule: urn:urn-smith:core:rule:at-least-bound
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:output-keeps-rules
        message: Must give an output that passes the rules of the output
        fix: Change the implementation so that the output passes its rules
        details:
          - '  cause: /total: Must be 2 or more'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:output-keeps-rules
        message: Must give an output that passes the rules of the output
        fix: Change the implementation so that the output passes its rules
        details:
          - '  cause: Must be 2 or more'
      """

  Scenario: An implementation that throws an error, and one that throws a refused output
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: threw
                message: |-
                  n is undefined
                  at price
                issues: []
                refused: false
                unwritten: false
              second:
                kind: threw
                message: |-
                  n is undefined
                  at price
                issues: []
                refused: false
                unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: threw
                message: Must be 2 or more
                issues:
                  - rule: urn:urn-smith:core:rule:at-least-bound
                    at: /a/0
                    message: Must be 2 or more
                    fix: Write 2 or more
                refused: false
                unwritten: false
              second:
                kind: threw
                message: Must be 2 or more
                issues:
                  - rule: urn:urn-smith:core:rule:at-least-bound
                    at: /a/0
                    message: Must be 2 or more
                    fix: Write 2 or more
                refused: false
                unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:implementation-returns
        message: Must give an output, not throw
        fix: Write the operation in the implementation, or fix the error that it throws
        details:
          - '  cause: n is undefined'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:output-keeps-rules
        message: Must give an output that passes the rules of the output
        fix: Change the implementation so that the output passes its rules
        details:
          - '  cause: /a/0: Must be 2 or more'
      """

  Scenario: A scenario that needs an operation that is not written waits
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: threw
                message: is not written yet
                issues: []
                refused: false
                unwritten: true
              second:
                kind: threw
                message: is not written yet
                issues: []
                refused: false
                unwritten: true
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: fails
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: threw
                message: is not written yet
                issues: []
                refused: false
                unwritten: true
              second:
                kind: threw
                message: is not written yet
                issues: []
                refused: false
                unwritten: true
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: input-refused
                rule: urn:acme:shop:rule:even
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: threw
                message: is not written yet
                issues: []
                refused: false
                unwritten: true
              second:
                kind: threw
                message: is not written yet
                issues: []
                refused: false
                unwritten: true
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues:
                - rule: urn:acme:shop:rule:even
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
              unwritten: true
            expected:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues:
                - rule: urn:acme:shop:rule:even
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
              unwritten: true
            calls:
              first:
                kind: gave
                result: '5'
              second:
                kind: gave
                result: '5'
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '5'
              second:
                kind: gave
                result: '5'
            kept:
              numbers: []
              issues:
                - rule: urn:acme:shop:rule:even
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
              unwritten: true
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions:
                - urn:acme:shop:operation:is-free
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            picked:
              kind: threw
              message: is not written yet
              issues: []
              refused: false
              unwritten: true
            calls:
              first:
                kind: gave
                result: '5'
              second:
                kind: gave
                result: '5'
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A number that is not plain, in the input and in the expected value
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers:
                - '2'
                - '1e3'
              issues: []
              unwritten: false
              fault: later
            expected:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '0x1F'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers:
                - '0x1F'
              issues: []
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:4
        rule: urn:urn-smith:scenario-checking:rule:plain-number
        message: Must write each number as digits, such as 1000
        fix: Write the number as digits with an optional minus and fraction
        details:
          - '  cause: 1e3 is not a plain number'
      - place: shop.features/price.feature:8
        rule: urn:urn-smith:scenario-checking:rule:plain-number
        message: Must write each number as digits, such as 1000
        fix: Write the number as digits with an optional minus and fraction
        details:
          - '  cause: 0x1F is not a plain number'
      """

  Scenario: A doc string that is not YAML
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
              fault: Map keys must be unique
            expected:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: 'a: 1'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
              fault: Map keys must be unique
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:4
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: Change the doc string to a value of that type, or name the output that the operation gives for the input
        details:
          - '  cause: Map keys must be unique'
      - place: shop.features/price.feature:8
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: Change the doc string to a value of that type, or name the output that the operation gives for the input
        details:
          - '  cause: Map keys must be unique'
      """

  Scenario: A value that does not fit its type gives the place in the value
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues:
                - rule: urn:urn-smith:core:rule:at-least-bound
                  at: /amount
                  message: Must be 2 or more
                  fix: Write 2 or more
                - rule: urn:acme:shop:rule:even
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '1'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues:
                - rule: urn:urn-smith:core:rule:at-least-bound
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: fails
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues:
                - rule: urn:urn-smith:core:rule:at-least-bound
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:4
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: 'Change the doc string at /amount: Write 2 or more'
        details:
          - '  cause: /amount: Must be 2 or more'
      - place: shop.features/price.feature:8
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: 'Change the doc string: Write 2 or more'
        details:
          - '  cause: Must be 2 or more'
      - place: shop.features/price.feature:4
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: 'Change the doc string: Write 2 or more'
        details:
          - '  cause: Must be 2 or more'
      """

  Scenario: The input of a check that breaks the rule of the check gets the steps to write
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: result
                expected: 'false'
            operation:
              urn: urn:acme:shop:operation:even-check
              outputs:
                - name: result
                  valued: true
              conditions: []
              checks:
                - urn:acme:shop:rule:odd
                - urn:acme:shop:rule:even
              definition: urn:acme:shop:definition:amount
            given:
              numbers: []
              issues:
                - rule: urn:urn-smith:core:rule:at-least-bound
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
                - rule: urn:acme:shop:rule:even
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: result
                expected: 'false'
            operation:
              urn: urn:acme:shop:operation:even-check
              outputs:
                - name: result
                  valued: true
              conditions: []
              checks:
                - urn:acme:shop:rule:odd
              definition: urn:acme:shop:definition:amount
            given:
              numbers: []
              issues:
                - rule: urn:acme:shop:rule:even
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:4
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: 'Write the steps When I check a "urn:acme:shop:definition:amount" with: and Then the value is refused by "urn:acme:shop:rule:even", because the check never gets a value that breaks its rule'
        details:
          - '  cause: Must be 2 or more'
      - place: shop.features/price.feature:4
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: 'Change the doc string: Write 2 or more'
        details:
          - '  cause: Must be 2 or more'
      """

  Scenario: The input of a check with no definition gets the usual fix
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: result
                expected: 'false'
            operation:
              urn: urn:acme:shop:operation:even-check
              outputs:
                - name: result
                  valued: true
              conditions: []
              checks:
                - urn:acme:shop:rule:odd
                - urn:acme:shop:rule:even
            given:
              numbers: []
              issues:
                - rule: urn:acme:shop:rule:even
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:4
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: 'Change the doc string: Write 2 or more'
        details:
          - '  cause: Must be 2 or more'
      """

  Scenario: An output that the operation does not have gets the nearest output
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cots
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: no-value-output
                output: nothing
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions:
                - urn:acme:shop:operation:is-free
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:8
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: Write cost in place of cots
        found: cots
        details:
          - '  cause: The operation has no output cots'
      - place: shop.features/price.feature:8
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: Write one of the allowed names
        found: nothing
        allowed: cost, free
        details:
          - '  cause: The operation has no output nothing'
      """

  Scenario: The guards pick the output
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: no-value-output
                output: free
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions:
                - urn:acme:shop:operation:is-free
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            picked:
              kind: gave
              output: free
            calls:
              first:
                kind: gave
                result: '{ output: free }'
              second:
                kind: gave
                result: '{ output: free }'
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: no-value-output
                output: free
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions:
                - urn:acme:shop:operation:is-free
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            picked:
              kind: gave
              output: cost
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: no-value-output
                output: free
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions:
                - urn:acme:shop:operation:is-free
                - urn:acme:shop:operation:is-gift
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            picked:
              kind: gave
              output: cost
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions:
                - urn:acme:shop:operation:is-free
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
            picked:
              kind: gave
              output: cost
            calls:
              first:
                kind: gave
                result: '{ output: cost, value: 4 }'
              second:
                kind: gave
                result: '{ output: cost, value: 4 }'
            kept:
              numbers: []
              issues: []
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change isFree, which picks the output, so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: the output cost'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change isFree or isGift, which picks the output, so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: the output cost'
      """

  Scenario: The implementation gives another output than its guards pick
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: no-value-output
                output: free
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions:
                - urn:acme:shop:operation:is-free
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            picked:
              kind: gave
              output: free
            calls:
              first:
                kind: gave
                result: '{ output: cost, value: 4 }'
              second:
                kind: gave
                result: '{ output: cost, value: 4 }'
            kept:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: no-value-output
                output: free
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '{ output: cost, value: 4 }'
              second:
                kind: gave
                result: '{ output: cost, value: 4 }'
            kept:
              numbers: []
              issues: []
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change isFree, which picks the output, so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: the output cost'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: the output cost'
      """

  Scenario: A guard that throws
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: no-value-output
                output: free
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions:
                - urn:acme:shop:operation:is-free
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            picked:
              kind: threw
              message: boom
              issues: []
              refused: false
              unwritten: false
              operation: urn:acme:shop:operation:is-free
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: no-value-output
                output: free
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions:
                - urn:acme:shop:operation:is-free
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            picked:
              kind: threw
              message: no output
              issues: []
              refused: false
              unwritten: false
              operation: urn:acme:shop:operation:price
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: no-value-output
                output: free
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            picked:
              kind: threw
              message: no output
              issues: []
              refused: false
              unwritten: false
              operation: urn:acme:shop:operation:is-free
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: no-value-output
                output: free
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions:
                - urn:acme:shop:operation:is-free
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            picked:
              kind: threw
              message: refused
              issues:
                - rule: urn:acme:shop:rule:even
                  at: /amount
                  message: Must be 2 or more
                  fix: Write 2 or more
              refused: false
              unwritten: false
              operation: urn:acme:shop:operation:price
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:implementation-returns
        message: Must give an output, not throw
        fix: Write the operation in the implementation, or fix the error that it throws
        details:
          - '  cause: boom'
      - place: shop.features/price.feature:4
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: Change the doc string to a value of that type, or name the output that the operation gives for the input
        details:
          - '  cause: no output'
      - place: shop.features/price.feature:4
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: Change the doc string to a value of that type, or name the output that the operation gives for the input
        details:
          - '  cause: no output'
      - place: shop.features/price.feature:4
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: Change the doc string to a value of that type, or name the output that the operation gives for the input
        details:
          - '  cause: /amount: Must be 2 or more'
      """

  Scenario: A run that fails as the scenario expects
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: fails
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: threw
                message: no stock
                issues: []
                refused: false
                unwritten: false
                operation: urn:acme:shop:operation:price
                reason: no stock
              second:
                kind: threw
                message: no stock
                issues: []
                refused: false
                unwritten: false
                operation: urn:acme:shop:operation:price
                reason: no stock
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: fails
                reason: no stock
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: threw
                message: no stock
                issues: []
                refused: false
                unwritten: false
                operation: urn:acme:shop:operation:price
                reason: no stock
              second:
                kind: threw
                message: no stock
                issues: []
                refused: false
                unwritten: false
                operation: urn:acme:shop:operation:price
                reason: no stock
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: fails
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: threw
                message: no stock
                issues: []
                refused: true
                unwritten: false
                operation: urn:acme:shop:operation:tax
                reason: no stock
              second:
                kind: threw
                message: no stock
                issues: []
                refused: true
                unwritten: false
                operation: urn:acme:shop:operation:tax
                reason: no stock
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A run that fails for another reason, or that gives an output
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: fails
                reason: no stock
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: threw
                message: closed
                issues: []
                refused: false
                unwritten: false
                operation: urn:acme:shop:operation:price
                reason: closed
              second:
                kind: threw
                message: closed
                issues: []
                refused: false
                unwritten: false
                operation: urn:acme:shop:operation:price
                reason: closed
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: fails
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '4'
              second:
                kind: gave
                result: '4'
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: the reason "closed"'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: 4'
      """

  Scenario: A run that fails with an error that the contract does not declare
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: fails
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: threw
                message: boom
                issues: []
                refused: false
                unwritten: false
              second:
                kind: threw
                message: boom
                issues: []
                refused: false
                unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: fails
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: threw
                message: boom
                issues: []
                refused: false
                unwritten: false
                operation: urn:acme:shop:operation:tax
                reason: closed
              second:
                kind: threw
                message: boom
                issues: []
                refused: false
                unwritten: false
                operation: urn:acme:shop:operation:tax
                reason: closed
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: fails
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: threw
                message: refused
                issues:
                  - rule: urn:acme:shop:rule:even
                    at: ''
                    message: Must be 2 or more
                    fix: Write 2 or more
                refused: false
                unwritten: false
                operation: urn:acme:shop:operation:price
              second:
                kind: threw
                message: refused
                issues:
                  - rule: urn:acme:shop:rule:even
                    at: ''
                    message: Must be 2 or more
                    fix: Write 2 or more
                refused: false
                unwritten: false
                operation: urn:acme:shop:operation:price
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: fails
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: threw
                message: a
                issues: []
                refused: false
                unwritten: false
              second:
                kind: gave
                result: '4'
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:implementation-returns
        message: Must give an output, not throw
        fix: Write the operation in the implementation, or fix the error that it throws
        details:
          - '  cause: boom'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:implementation-returns
        message: Must give an output, not throw
        fix: Write the operation in the implementation, or fix the error that it throws
        details:
          - '  cause: boom'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:output-keeps-rules
        message: Must give an output that passes the rules of the output
        fix: Change the implementation so that the output passes its rules
        details:
          - '  cause: Must be 2 or more'
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:same-output
        message: Must give the same output each time for the same input
        fix: Keep no value between calls, and put a value that the next call needs in the output
        details: []
      """

  Scenario: An input that the rule of the scenario refuses
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: input-refused
                rule: urn:acme:shop:rule:even
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues:
                - rule: urn:urn-smith:core:rule:at-least-bound
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
                - rule: urn:acme:shop:rule:even
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: input-refused
                rule: urn:acme:shop:rule:even
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: threw
                message: refused
                issues:
                  - rule: urn:urn-smith:core:rule:at-least-bound
                    at: ''
                    message: Must be 2 or more
                    fix: Write 2 or more
                  - rule: urn:acme:shop:rule:even
                    at: ''
                    message: Must be 2 or more
                    fix: Write 2 or more
                refused: false
                unwritten: false
              second:
                kind: threw
                message: refused
                issues:
                  - rule: urn:urn-smith:core:rule:at-least-bound
                    at: ''
                    message: Must be 2 or more
                    fix: Write 2 or more
                  - rule: urn:acme:shop:rule:even
                    at: ''
                    message: Must be 2 or more
                    fix: Write 2 or more
                refused: false
                unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An input that no rule or another rule refuses
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: input-refused
                rule: urn:acme:shop:rule:even
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues:
                - rule: urn:urn-smith:core:rule:at-least-bound
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: input-refused
                rule: urn:acme:shop:rule:even
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '4'
              second:
                kind: gave
                result: '4'
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: input-refused
                rule: urn:acme:shop:rule:even
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: threw
                message: refused
                issues:
                  - rule: urn:urn-smith:core:rule:at-least-bound
                    at: ''
                    message: Must be 2 or more
                    fix: Write 2 or more
                refused: false
                unwritten: false
              second:
                kind: threw
                message: refused
                issues:
                  - rule: urn:urn-smith:core:rule:at-least-bound
                    at: ''
                    message: Must be 2 or more
                    fix: Write 2 or more
                refused: false
                unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: input-refused
                rule: urn:acme:shop:rule:even
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: threw
                message: boom
                issues: []
                refused: false
                unwritten: false
              second:
                kind: threw
                message: boom
                issues: []
                refused: false
                unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:8
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: Write urn:urn-smith:core:rule:at-least-bound in place of urn:acme:shop:rule:even, or change the value of the When step
        details:
          - '  cause: urn:urn-smith:core:rule:at-least-bound refuses it, and not urn:acme:shop:rule:even'
      - place: shop.features/price.feature:8
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: Change the value of the When step to one that urn:acme:shop:rule:even refuses
        details:
          - '  cause: urn:acme:shop:rule:even does not refuse it'
      - place: shop.features/price.feature:8
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: Write urn:urn-smith:core:rule:at-least-bound in place of urn:acme:shop:rule:even, or change the value of the When step
        details:
          - '  cause: urn:urn-smith:core:rule:at-least-bound refuses it, and not urn:acme:shop:rule:even'
      - place: shop.features/price.feature:8
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: Change the value of the When step to one that urn:acme:shop:rule:even refuses
        details:
          - '  cause: urn:acme:shop:rule:even does not refuse it'
      """

  Scenario: A value that the rule of the scenario refuses, and values that it does not refuse
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: check
                line: 4
                definition: urn:acme:shop:definition:amount
                value: '1.5'
              then:
                line: 8
                kind: value-refused
                rule: urn:acme:shop:rule:even
            operation:
              urn: ''
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues:
                - rule: urn:acme:shop:rule:even
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: check
                line: 4
                definition: urn:acme:shop:definition:amount
                value: '1.5'
              then:
                line: 8
                kind: value-refused
                rule: urn:acme:shop:rule:even
            operation:
              urn: ''
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues:
                - rule: urn:urn-smith:core:rule:at-least-bound
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: check
                line: 4
                definition: urn:acme:shop:definition:amount
                value: '1.5'
              then:
                line: 8
                kind: value-refused
                rule: urn:acme:shop:rule:even
            operation:
              urn: ''
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:8
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: Write urn:urn-smith:core:rule:at-least-bound in place of urn:acme:shop:rule:even, or change the value of the When step
        details:
          - '  cause: urn:urn-smith:core:rule:at-least-bound refuses it, and not urn:acme:shop:rule:even'
      - place: shop.features/price.feature:8
        rule: urn:urn-smith:scenario-checking:rule:step-value-fits-type
        message: Must be a value of the type that the step needs
        fix: Change the value of the When step to one that urn:acme:shop:rule:even refuses
        details:
          - '  cause: urn:acme:shop:rule:even does not refuse it'
      """

  Scenario: A value with no facts of its own fits its type
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '5'
              second:
                kind: gave
                result: '5'
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: 5'
      """

  Scenario: An expected output with no value, for an output that has a value
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: no-value-output
                output: cost
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            calls:
              first:
                kind: gave
                result: '5'
              second:
                kind: gave
                result: '5'
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change price in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: 5'
      """

  Scenario: The value of an output that has none is not checked
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: no-value-output
                output: free
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions:
                - urn:acme:shop:operation:is-free
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            picked:
              kind: gave
              output: free
            calls:
              first:
                kind: gave
                result: '{ output: free, value: 4 }'
              second:
                kind: gave
                result: '{ output: free, value: 4 }'
            kept:
              numbers: []
              issues:
                - rule: urn:acme:shop:rule:even
                  at: ''
                  message: Must be 2 or more
                  fix: Write 2 or more
              unwritten: false
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An implementation that gives nothing where it must name an output
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: no-value-output
                output: free
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions:
                - urn:acme:shop:operation:is-free
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            picked:
              kind: gave
              output: free
            calls:
              first:
                kind: gave
                result: 'null'
              second:
                kind: gave
                result: 'null'
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop.features/price.feature:3
        rule: urn:urn-smith:scenario-checking:rule:passing-scenario
        message: Must give the output and the value that the scenario expects
        fix: Change isFree, which picks the output, so that it gives what the scenario expects, or correct the scenario when the contract says otherwise
        details:
          - '  gave: the output undefined'
      """

  Scenario: Generated inputs that all pass
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties:
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            in-time: true
            own: 18
            refused: 100
            made: 2
            inputs:
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: gave
                    result: '4'
                  second:
                    kind: gave
                    result: '4'
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: gave
                    result: '4'
                  second:
                    kind: gave
                    result: '4'
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A generator that is not in time gives only that problem
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties:
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            in-time: false
            own: 0
            refused: 100
            made: 0
            inputs: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.contract.yaml#/operations/price
        rule: urn:urn-smith:scenario-checking:rule:inputs-in-time
        message: Must have an input type whose values can be made within the time budget
        fix: Make the counts or the pattern of the input type smaller
        details: []
      """

  Scenario: Fewer than 20 inputs with 20 or more refused is a gap
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties:
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            in-time: true
            own: 18
            refused: 20
            made: 1
            inputs:
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: gave
                    result: '4'
                  second:
                    kind: gave
                    result: '4'
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            in-time: true
            own: 0
            refused: 20
            made: 0
            inputs: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.contract.yaml#/operations/price
        rule: urn:urn-smith:scenario-checking:rule:enough-generated-inputs
        message: Must run on at least 20 different inputs
        fix: Add scenarios with different inputs, because the generator changes them into more inputs
        details:
          - '  inputs: 19'
      - place: shop/shop.contract.yaml#/operations/price
        rule: urn:urn-smith:scenario-checking:rule:enough-generated-inputs
        message: Must run on at least 20 different inputs
        fix: Add scenarios with different inputs, because the generator changes them into more inputs
        details:
          - '  inputs: 0'
      """

  Scenario: Fewer than 20 inputs with fewer than 20 refused is no gap
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties:
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            in-time: true
            own: 18
            refused: 19
            made: 1
            inputs:
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: gave
                    result: '4'
                  second:
                    kind: gave
                    result: '4'
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            in-time: true
            own: 0
            refused: 19
            made: 0
            inputs: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An input that the operation does not take counts as refused
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties:
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            in-time: true
            own: 0
            refused: 18
            made: 3
            inputs:
              - text: '{ amount: 2 }'
                fits: false
                calls:
                  first:
                    kind: threw
                    message: boom
                    issues: []
                    refused: false
                    unwritten: false
                  second:
                    kind: threw
                    message: boom
                    issues: []
                    refused: false
                    unwritten: false
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: threw
                    message: boom
                    issues: []
                    refused: false
                    unwritten: false
                  second:
                    kind: threw
                    message: boom
                    issues: []
                    refused: false
                    unwritten: false
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
                picked:
                  kind: threw
                  message: outside
                  issues: []
                  refused: false
                  unwritten: false
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: gave
                    result: '4'
                  second:
                    kind: gave
                    result: '4'
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.contract.yaml#/operations/price
        rule: urn:urn-smith:scenario-checking:rule:enough-generated-inputs
        message: Must run on at least 20 different inputs
        fix: Add scenarios with different inputs, because the generator changes them into more inputs
        details:
          - '  inputs: 1'
      """

  Scenario: A generated input that gives an error stops at the first
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties:
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            in-time: true
            own: 0
            refused: 0
            made: 0
            inputs:
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: gave
                    result: '4'
                  second:
                    kind: gave
                    result: '4'
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
              - text: '{ amount: 3 }'
                fits: true
                calls:
                  first:
                    kind: threw
                    message: boom
                    issues: []
                    refused: false
                    unwritten: false
                  second:
                    kind: threw
                    message: boom
                    issues: []
                    refused: false
                    unwritten: false
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
              - text: '{ amount: 5 }'
                fits: true
                calls:
                  first:
                    kind: threw
                    message: boom
                    issues: []
                    refused: false
                    unwritten: false
                  second:
                    kind: threw
                    message: boom
                    issues: []
                    refused: false
                    unwritten: false
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.contract.yaml#/operations/price
        rule: urn:urn-smith:scenario-checking:rule:generated-inputs-pass
        message: Must give an output that passes its rules, and not throw, for each generated input
        fix: Add a scenario for the input below, then fix the implementation
        details:
          - '  input: { amount: 3 }'
      """

  Scenario: A generated input whose output breaks a rule
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties:
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            in-time: true
            own: 0
            refused: 0
            made: 0
            inputs:
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: gave
                    result: '4'
                  second:
                    kind: gave
                    result: '4'
                kept:
                  numbers: []
                  issues:
                    - rule: urn:acme:shop:rule:even
                      at: ''
                      message: Must be 2 or more
                      fix: Write 2 or more
                  unwritten: false
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.contract.yaml#/operations/price
        rule: urn:urn-smith:scenario-checking:rule:generated-inputs-pass
        message: Must give an output that passes its rules, and not throw, for each generated input
        fix: Add a scenario for the input below, then fix the implementation
        details:
          - '  input: { amount: 2 }'
      """

  Scenario: A generated input with two different outputs
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties:
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            in-time: true
            own: 0
            refused: 0
            made: 0
            inputs:
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: gave
                    result: '4'
                  second:
                    kind: gave
                    result: '5'
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            in-time: true
            own: 0
            refused: 0
            made: 0
            inputs:
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: threw
                    message: is not written yet
                    issues: []
                    refused: false
                    unwritten: true
                  second:
                    kind: gave
                    result: '5'
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.contract.yaml#/operations/price
        rule: urn:urn-smith:scenario-checking:rule:same-output
        message: Must give the same output each time for the same input
        fix: Keep no value between calls, and put a value that the next call needs in the output
        details:
          - '  input: { amount: 2 }'
      - place: shop/shop.contract.yaml#/operations/price
        rule: urn:urn-smith:scenario-checking:rule:same-output
        message: Must give the same output each time for the same input
        fix: Keep no value between calls, and put a value that the next call needs in the output
        details:
          - '  input: { amount: 2 }'
      """

  Scenario: A generated input that needs an operation that is not written stops the run of the operation
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties:
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            in-time: true
            own: 0
            refused: 30
            made: 0
            inputs:
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: threw
                    message: is not written yet
                    issues: []
                    refused: false
                    unwritten: true
                  second:
                    kind: threw
                    message: is not written yet
                    issues: []
                    refused: false
                    unwritten: true
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: threw
                    message: boom
                    issues: []
                    refused: false
                    unwritten: false
                  second:
                    kind: threw
                    message: boom
                    issues: []
                    refused: false
                    unwritten: false
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A failure that the contract declares passes, and other failures do not
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties:
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            in-time: true
            own: 0
            refused: 0
            made: 0
            inputs:
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: threw
                    message: no stock
                    issues: []
                    refused: false
                    unwritten: false
                    operation: urn:acme:shop:operation:price
                    reason: no stock
                  second:
                    kind: threw
                    message: no stock
                    issues: []
                    refused: false
                    unwritten: false
                    operation: urn:acme:shop:operation:price
                    reason: no stock
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: threw
                    message: no stock
                    issues: []
                    refused: true
                    unwritten: false
                    operation: urn:acme:shop:operation:tax
                  second:
                    kind: threw
                    message: no stock
                    issues: []
                    refused: true
                    unwritten: false
                    operation: urn:acme:shop:operation:tax
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            in-time: true
            own: 0
            refused: 0
            made: 0
            inputs:
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: threw
                    message: no
                    issues:
                      - rule: urn:acme:shop:rule:even
                        at: ''
                        message: Must be 2 or more
                        fix: Write 2 or more
                    refused: false
                    unwritten: false
                    operation: urn:acme:shop:operation:price
                  second:
                    kind: threw
                    message: no
                    issues:
                      - rule: urn:acme:shop:rule:even
                        at: ''
                        message: Must be 2 or more
                        fix: Write 2 or more
                    refused: false
                    unwritten: false
                    operation: urn:acme:shop:operation:price
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            in-time: true
            own: 0
            refused: 0
            made: 0
            inputs:
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: threw
                    message: no
                    issues: []
                    refused: false
                    unwritten: false
                    operation: urn:acme:shop:operation:tax
                  second:
                    kind: threw
                    message: no
                    issues: []
                    refused: false
                    unwritten: false
                    operation: urn:acme:shop:operation:tax
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.contract.yaml#/operations/price
        rule: urn:urn-smith:scenario-checking:rule:generated-inputs-pass
        message: Must give an output that passes its rules, and not throw, for each generated input
        fix: Add a scenario for the input below, then fix the implementation
        details:
          - '  input: { amount: 2 }'
      - place: shop/shop.contract.yaml#/operations/price
        rule: urn:urn-smith:scenario-checking:rule:generated-inputs-pass
        message: Must give an output that passes its rules, and not throw, for each generated input
        fix: Add a scenario for the input below, then fix the implementation
        details:
          - '  input: { amount: 2 }'
      """

  Scenario: An output with no value is not checked, and an output that the operation does not have is a problem
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties:
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions:
                - urn:acme:shop:operation:is-free
              checks: []
            in-time: true
            own: 0
            refused: 0
            made: 0
            inputs:
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: gave
                    result: '{ output: free }'
                  second:
                    kind: gave
                    result: '{ output: free }'
                kept:
                  numbers: []
                  issues:
                    - rule: urn:acme:shop:rule:even
                      at: ''
                      message: Must be 2 or more
                      fix: Write 2 or more
                  unwritten: false
                picked:
                  kind: gave
                  output: free
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions:
                - urn:acme:shop:operation:is-free
              checks: []
            in-time: true
            own: 0
            refused: 0
            made: 0
            inputs:
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: gave
                    result: '{ output: gift }'
                  second:
                    kind: gave
                    result: '{ output: gift }'
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
                picked:
                  kind: gave
                  output: free
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.contract.yaml#/operations/price
        rule: urn:urn-smith:scenario-checking:rule:generated-inputs-pass
        message: Must give an output that passes its rules, and not throw, for each generated input
        fix: Add a scenario for the input below, then fix the implementation
        details:
          - '  input: { amount: 2 }'
      """

  Scenario: A generated input whose named output breaks a rule
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties:
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: free
                  valued: false
                - name: cost
                  valued: true
              conditions:
                - urn:acme:shop:operation:is-free
              checks: []
            in-time: true
            own: 0
            refused: 0
            made: 0
            inputs:
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: gave
                    result: '{ output: cost, value: 1 }'
                  second:
                    kind: gave
                    result: '{ output: cost, value: 1 }'
                kept:
                  numbers: []
                  issues:
                    - rule: urn:acme:shop:rule:even
                      at: ''
                      message: Must be 2 or more
                      fix: Write 2 or more
                  unwritten: false
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.contract.yaml#/operations/price
        rule: urn:urn-smith:scenario-checking:rule:generated-inputs-pass
        message: Must give an output that passes its rules, and not throw, for each generated input
        fix: Add a scenario for the input below, then fix the implementation
        details:
          - '  input: { amount: 2 }'
      """

  Scenario: A guard that throws stops only the inputs that the operation itself refuses
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties:
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions:
                - urn:acme:shop:operation:is-free
              checks: []
            in-time: true
            own: 0
            refused: 0
            made: 0
            inputs:
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: threw
                    message: boom
                    issues: []
                    refused: false
                    unwritten: false
                  second:
                    kind: threw
                    message: boom
                    issues: []
                    refused: false
                    unwritten: false
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
                picked:
                  kind: threw
                  message: out
                  issues: []
                  refused: false
                  unwritten: false
                  operation: urn:acme:shop:operation:price
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
              conditions:
                - urn:acme:shop:operation:is-free
              checks: []
            in-time: true
            own: 0
            refused: 0
            made: 0
            inputs:
              - text: '{ amount: 3 }'
                fits: true
                calls:
                  first:
                    kind: threw
                    message: boom
                    issues: []
                    refused: false
                    unwritten: false
                    operation: urn:acme:shop:operation:is-free
                  second:
                    kind: threw
                    message: boom
                    issues: []
                    refused: false
                    unwritten: false
                    operation: urn:acme:shop:operation:is-free
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
                picked:
                  kind: threw
                  message: boom
                  issues: []
                  refused: false
                  unwritten: false
                  operation: urn:acme:shop:operation:is-free
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.contract.yaml#/operations/price
        rule: urn:urn-smith:scenario-checking:rule:generated-inputs-pass
        message: Must give an output that passes its rules, and not throw, for each generated input
        fix: Add a scenario for the input below, then fix the implementation
        details:
          - '  input: { amount: 3 }'
      """

  Scenario: The generated files, the runtime and the files that the gate can read are pure
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses:
          - path: shop/shop.implementation.ts
            line: 1
            text: import { a } from "shop/shop.generated.ts";
            use:
              kind: module
              target: shop/shop.generated.ts
              beside: false
              follows: false
              known: false
          - path: shop/shop.implementation.ts
            line: 2
            text: import { a } from "shop/runtime.ts";
            use:
              kind: module
              target: shop/runtime.ts
              beside: true
              follows: true
              known: false
          - path: shop/shop.implementation.ts
            line: 3
            text: import { a } from "shop/core.implementation.ts";
            use:
              kind: module
              target: shop/core.implementation.ts
              beside: true
              follows: false
              known: false
          - path: shop/shop.implementation.ts
            line: 4
            text: import { a } from "shop/i-regexp.ts";
            use:
              kind: module
              target: shop/i-regexp.ts
              beside: true
              follows: true
              known: false
          - path: shop/shop.implementation.ts
            line: 5
            text: import { a } from "shop/tz-version.ts";
            use:
              kind: module
              target: shop/tz-version.ts
              beside: true
              follows: true
              known: false
          - path: shop/shop.implementation.ts
            line: 6
            text: import { a } from "shop/yaml.ts";
            use:
              kind: module
              target: shop/yaml.ts
              beside: true
              follows: true
              known: false
          - path: shop/shop.implementation.ts
            line: 7
            text: import { a } from "rules.ts";
            use:
              kind: module
              target: rules.ts
              beside: false
              follows: true
              known: true
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Other imports are impure
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses:
          - path: shop/shop.implementation.ts
            line: 1
            text: import { a } from "node:fs";
            use:
              kind: module
              beside: true
              follows: true
              known: true
          - path: shop/shop.implementation.ts
            line: 2
            text: import { a } from "other/runtime.ts";
            use:
              kind: module
              target: other/runtime.ts
              beside: false
              follows: true
              known: false
          - path: shop/shop.implementation.ts
            line: 3
            text: import { a } from "shop/rules.ts";
            use:
              kind: module
              target: shop/rules.ts
              beside: true
              follows: false
              known: true
          - path: shop/shop.implementation.ts
            line: 4
            text: import { a } from "shop/rules.ts";
            use:
              kind: module
              target: shop/rules.ts
              beside: true
              follows: true
              known: false
          - path: shop/shop.implementation.ts
            line: 5
            text: import { a } from "shop/rules.js";
            use:
              kind: module
              target: shop/rules.js
              beside: true
              follows: true
              known: true
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.implementation.ts:1
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: Must import only the generated files, the runtime and files beside the implementation
        fix: Remove the import, and write the code that it gives in the implementation
        details:
          - '  cause: import { a } from "node:fs";'
      - place: shop/shop.implementation.ts:2
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: Must import only the generated files, the runtime and files beside the implementation
        fix: Remove the import, and write the code that it gives in the implementation
        details:
          - '  cause: import { a } from "other/runtime.ts";'
      - place: shop/shop.implementation.ts:3
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: Must import only the generated files, the runtime and files beside the implementation
        fix: Remove the import, and write the code that it gives in the implementation
        details:
          - '  cause: import { a } from "shop/rules.ts";'
      - place: shop/shop.implementation.ts:4
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: Must import only the generated files, the runtime and files beside the implementation
        fix: Remove the import, and write the code that it gives in the implementation
        details:
          - '  cause: import { a } from "shop/rules.ts";'
      - place: shop/shop.implementation.ts:5
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: Must import only the generated files, the runtime and files beside the implementation
        fix: Remove the import, and write the code that it gives in the implementation
        details:
          - '  cause: import { a } from "shop/rules.js";'
      """

  Scenario: Names that a file declares, and members, are pure except the ones that reach the machine
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses:
          - path: shop/shop.implementation.ts
            line: 1
            text: price
            use:
              kind: own-name
              name: price
          - path: shop/shop.implementation.ts
            line: 2
            text: stack
            use:
              kind: own-name
              name: stack
          - path: shop/shop.implementation.ts
            line: 3
            text: toLocaleDate
            use:
              kind: own-name
              name: toLocaleDate
          - path: shop/shop.implementation.ts
            line: 4
            text: add
            use:
              kind: member-name
              name: add
          - path: shop/shop.implementation.ts
            line: 5
            text: constructors
            use:
              kind: member-name
              name: constructors
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Names that reach the machine or the constructor are impure
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses:
          - path: shop/shop.implementation.ts
            line: 1
            text: constructor
            use:
              kind: own-name
              name: constructor
          - path: shop/shop.implementation.ts
            line: 2
            text: prototype
            use:
              kind: own-name
              name: prototype
          - path: shop/shop.implementation.ts
            line: 3
            text: __proto__
            use:
              kind: own-name
              name: __proto__
          - path: shop/shop.implementation.ts
            line: 4
            text: constructor
            use:
              kind: member-name
              name: constructor
          - path: shop/shop.implementation.ts
            line: 5
            text: stack
            use:
              kind: member-name
              name: stack
          - path: shop/shop.implementation.ts
            line: 6
            text: localeCompare
            use:
              kind: member-name
              name: localeCompare
          - path: shop/shop.implementation.ts
            line: 7
            text: toLocaleString
            use:
              kind: member-name
              name: toLocaleString
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.implementation.ts:1
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: constructor'
      - place: shop/shop.implementation.ts:2
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: prototype'
      - place: shop/shop.implementation.ts:3
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: __proto__'
      - place: shop/shop.implementation.ts:4
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: constructor'
      - place: shop/shop.implementation.ts:5
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: stack'
      - place: shop/shop.implementation.ts:6
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: localeCompare'
      - place: shop/shop.implementation.ts:7
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: toLocaleString'
      """

  Scenario: The values, the functions and the types that are always the same are pure
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses:
          - path: shop/shop.implementation.ts
            line: 1
            text: undefined
            use:
              kind: called-name
              name: undefined
          - path: shop/shop.implementation.ts
            line: 2
            text: NaN
            use:
              kind: called-name
              name: NaN
          - path: shop/shop.implementation.ts
            line: 3
            text: Infinity
            use:
              kind: called-name
              name: Infinity
          - path: shop/shop.implementation.ts
            line: 4
            text: undefined
            use:
              kind: made-name
              name: undefined
          - path: shop/shop.implementation.ts
            line: 5
            text: NaN
            use:
              kind: made-name
              name: NaN
          - path: shop/shop.implementation.ts
            line: 6
            text: Infinity
            use:
              kind: made-name
              name: Infinity
          - path: shop/shop.implementation.ts
            line: 7
            text: undefined
            use:
              kind: value-name
              name: undefined
          - path: shop/shop.implementation.ts
            line: 8
            text: NaN
            use:
              kind: value-name
              name: NaN
          - path: shop/shop.implementation.ts
            line: 9
            text: Infinity
            use:
              kind: value-name
              name: Infinity
          - path: shop/shop.implementation.ts
            line: 10
            text: undefined.a
            use:
              kind: read-name
              name: undefined
              member: a
          - path: shop/shop.implementation.ts
            line: 11
            text: NaN.a
            use:
              kind: read-name
              name: NaN
              member: a
          - path: shop/shop.implementation.ts
            line: 12
            text: Infinity.a
            use:
              kind: read-name
              name: Infinity
              member: a
          - path: shop/shop.implementation.ts
            line: 13
            text: isNaN
            use:
              kind: called-name
              name: isNaN
          - path: shop/shop.implementation.ts
            line: 14
            text: isFinite
            use:
              kind: called-name
              name: isFinite
          - path: shop/shop.implementation.ts
            line: 15
            text: parseInt
            use:
              kind: called-name
              name: parseInt
          - path: shop/shop.implementation.ts
            line: 16
            text: parseFloat
            use:
              kind: called-name
              name: parseFloat
          - path: shop/shop.implementation.ts
            line: 17
            text: Math
            use:
              kind: called-name
              name: Math
          - path: shop/shop.implementation.ts
            line: 18
            text: Math
            use:
              kind: made-name
              name: Math
          - path: shop/shop.implementation.ts
            line: 19
            text: JSON
            use:
              kind: called-name
              name: JSON
          - path: shop/shop.implementation.ts
            line: 20
            text: JSON
            use:
              kind: made-name
              name: JSON
          - path: shop/shop.implementation.ts
            line: 21
            text: Number
            use:
              kind: called-name
              name: Number
          - path: shop/shop.implementation.ts
            line: 22
            text: Number
            use:
              kind: made-name
              name: Number
          - path: shop/shop.implementation.ts
            line: 23
            text: String
            use:
              kind: called-name
              name: String
          - path: shop/shop.implementation.ts
            line: 24
            text: String
            use:
              kind: made-name
              name: String
          - path: shop/shop.implementation.ts
            line: 25
            text: Array
            use:
              kind: called-name
              name: Array
          - path: shop/shop.implementation.ts
            line: 26
            text: Array
            use:
              kind: made-name
              name: Array
          - path: shop/shop.implementation.ts
            line: 27
            text: Object
            use:
              kind: called-name
              name: Object
          - path: shop/shop.implementation.ts
            line: 28
            text: Object
            use:
              kind: made-name
              name: Object
          - path: shop/shop.implementation.ts
            line: 29
            text: BigInt
            use:
              kind: called-name
              name: BigInt
          - path: shop/shop.implementation.ts
            line: 30
            text: BigInt
            use:
              kind: made-name
              name: BigInt
          - path: shop/shop.implementation.ts
            line: 31
            text: Map
            use:
              kind: called-name
              name: Map
          - path: shop/shop.implementation.ts
            line: 32
            text: Map
            use:
              kind: made-name
              name: Map
          - path: shop/shop.implementation.ts
            line: 33
            text: Set
            use:
              kind: called-name
              name: Set
          - path: shop/shop.implementation.ts
            line: 34
            text: Set
            use:
              kind: made-name
              name: Set
          - path: shop/shop.implementation.ts
            line: 35
            text: RegExp
            use:
              kind: called-name
              name: RegExp
          - path: shop/shop.implementation.ts
            line: 36
            text: RegExp
            use:
              kind: made-name
              name: RegExp
          - path: shop/shop.implementation.ts
            line: 37
            text: Error
            use:
              kind: called-name
              name: Error
          - path: shop/shop.implementation.ts
            line: 38
            text: Error
            use:
              kind: made-name
              name: Error
          - path: shop/shop.implementation.ts
            line: 39
            text: TypeError
            use:
              kind: called-name
              name: TypeError
          - path: shop/shop.implementation.ts
            line: 40
            text: TypeError
            use:
              kind: made-name
              name: TypeError
          - path: shop/shop.implementation.ts
            line: 41
            text: RangeError
            use:
              kind: called-name
              name: RangeError
          - path: shop/shop.implementation.ts
            line: 42
            text: RangeError
            use:
              kind: made-name
              name: RangeError
          - path: shop/shop.implementation.ts
            line: 43
            text: Boolean
            use:
              kind: called-name
              name: Boolean
          - path: shop/shop.implementation.ts
            line: 44
            text: Boolean
            use:
              kind: made-name
              name: Boolean
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: The exact members of a global are pure
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses:
          - path: shop/shop.implementation.ts
            line: 1
            text: Math.abs
            use:
              kind: read-name
              name: Math
              member: abs
          - path: shop/shop.implementation.ts
            line: 2
            text: Math.ceil
            use:
              kind: read-name
              name: Math
              member: ceil
          - path: shop/shop.implementation.ts
            line: 3
            text: Math.clz32
            use:
              kind: read-name
              name: Math
              member: clz32
          - path: shop/shop.implementation.ts
            line: 4
            text: Math.f16round
            use:
              kind: read-name
              name: Math
              member: f16round
          - path: shop/shop.implementation.ts
            line: 5
            text: Math.floor
            use:
              kind: read-name
              name: Math
              member: floor
          - path: shop/shop.implementation.ts
            line: 6
            text: Math.fround
            use:
              kind: read-name
              name: Math
              member: fround
          - path: shop/shop.implementation.ts
            line: 7
            text: Math.imul
            use:
              kind: read-name
              name: Math
              member: imul
          - path: shop/shop.implementation.ts
            line: 8
            text: Math.max
            use:
              kind: read-name
              name: Math
              member: max
          - path: shop/shop.implementation.ts
            line: 9
            text: Math.min
            use:
              kind: read-name
              name: Math
              member: min
          - path: shop/shop.implementation.ts
            line: 10
            text: Math.round
            use:
              kind: read-name
              name: Math
              member: round
          - path: shop/shop.implementation.ts
            line: 11
            text: Math.sign
            use:
              kind: read-name
              name: Math
              member: sign
          - path: shop/shop.implementation.ts
            line: 12
            text: Math.trunc
            use:
              kind: read-name
              name: Math
              member: trunc
          - path: shop/shop.implementation.ts
            line: 13
            text: Math.E
            use:
              kind: read-name
              name: Math
              member: E
          - path: shop/shop.implementation.ts
            line: 14
            text: Math.LN10
            use:
              kind: read-name
              name: Math
              member: LN10
          - path: shop/shop.implementation.ts
            line: 15
            text: Math.LN2
            use:
              kind: read-name
              name: Math
              member: LN2
          - path: shop/shop.implementation.ts
            line: 16
            text: Math.LOG10E
            use:
              kind: read-name
              name: Math
              member: LOG10E
          - path: shop/shop.implementation.ts
            line: 17
            text: Math.LOG2E
            use:
              kind: read-name
              name: Math
              member: LOG2E
          - path: shop/shop.implementation.ts
            line: 18
            text: Math.PI
            use:
              kind: read-name
              name: Math
              member: PI
          - path: shop/shop.implementation.ts
            line: 19
            text: Math.SQRT1_2
            use:
              kind: read-name
              name: Math
              member: SQRT1_2
          - path: shop/shop.implementation.ts
            line: 20
            text: Math.SQRT2
            use:
              kind: read-name
              name: Math
              member: SQRT2
          - path: shop/shop.implementation.ts
            line: 21
            text: JSON.parse
            use:
              kind: read-name
              name: JSON
              member: parse
          - path: shop/shop.implementation.ts
            line: 22
            text: JSON.stringify
            use:
              kind: read-name
              name: JSON
              member: stringify
          - path: shop/shop.implementation.ts
            line: 23
            text: Number.isInteger
            use:
              kind: read-name
              name: Number
              member: isInteger
          - path: shop/shop.implementation.ts
            line: 24
            text: Number.isFinite
            use:
              kind: read-name
              name: Number
              member: isFinite
          - path: shop/shop.implementation.ts
            line: 25
            text: Number.isNaN
            use:
              kind: read-name
              name: Number
              member: isNaN
          - path: shop/shop.implementation.ts
            line: 26
            text: Number.isSafeInteger
            use:
              kind: read-name
              name: Number
              member: isSafeInteger
          - path: shop/shop.implementation.ts
            line: 27
            text: Number.parseFloat
            use:
              kind: read-name
              name: Number
              member: parseFloat
          - path: shop/shop.implementation.ts
            line: 28
            text: Number.parseInt
            use:
              kind: read-name
              name: Number
              member: parseInt
          - path: shop/shop.implementation.ts
            line: 29
            text: Number.MAX_SAFE_INTEGER
            use:
              kind: read-name
              name: Number
              member: MAX_SAFE_INTEGER
          - path: shop/shop.implementation.ts
            line: 30
            text: Number.MIN_SAFE_INTEGER
            use:
              kind: read-name
              name: Number
              member: MIN_SAFE_INTEGER
          - path: shop/shop.implementation.ts
            line: 31
            text: Number.EPSILON
            use:
              kind: read-name
              name: Number
              member: EPSILON
          - path: shop/shop.implementation.ts
            line: 32
            text: Number.MAX_VALUE
            use:
              kind: read-name
              name: Number
              member: MAX_VALUE
          - path: shop/shop.implementation.ts
            line: 33
            text: Number.MIN_VALUE
            use:
              kind: read-name
              name: Number
              member: MIN_VALUE
          - path: shop/shop.implementation.ts
            line: 34
            text: Number.POSITIVE_INFINITY
            use:
              kind: read-name
              name: Number
              member: POSITIVE_INFINITY
          - path: shop/shop.implementation.ts
            line: 35
            text: Number.NEGATIVE_INFINITY
            use:
              kind: read-name
              name: Number
              member: NEGATIVE_INFINITY
          - path: shop/shop.implementation.ts
            line: 36
            text: Number.NaN
            use:
              kind: read-name
              name: Number
              member: NaN
          - path: shop/shop.implementation.ts
            line: 37
            text: String.fromCharCode
            use:
              kind: read-name
              name: String
              member: fromCharCode
          - path: shop/shop.implementation.ts
            line: 38
            text: String.fromCodePoint
            use:
              kind: read-name
              name: String
              member: fromCodePoint
          - path: shop/shop.implementation.ts
            line: 39
            text: String.raw
            use:
              kind: read-name
              name: String
              member: raw
          - path: shop/shop.implementation.ts
            line: 40
            text: Array.isArray
            use:
              kind: read-name
              name: Array
              member: isArray
          - path: shop/shop.implementation.ts
            line: 41
            text: Array.from
            use:
              kind: read-name
              name: Array
              member: from
          - path: shop/shop.implementation.ts
            line: 42
            text: Array.of
            use:
              kind: read-name
              name: Array
              member: of
          - path: shop/shop.implementation.ts
            line: 43
            text: Object.entries
            use:
              kind: read-name
              name: Object
              member: entries
          - path: shop/shop.implementation.ts
            line: 44
            text: Object.keys
            use:
              kind: read-name
              name: Object
              member: keys
          - path: shop/shop.implementation.ts
            line: 45
            text: Object.values
            use:
              kind: read-name
              name: Object
              member: values
          - path: shop/shop.implementation.ts
            line: 46
            text: Object.fromEntries
            use:
              kind: read-name
              name: Object
              member: fromEntries
          - path: shop/shop.implementation.ts
            line: 47
            text: Object.hasOwn
            use:
              kind: read-name
              name: Object
              member: hasOwn
          - path: shop/shop.implementation.ts
            line: 48
            text: Object.freeze
            use:
              kind: read-name
              name: Object
              member: freeze
          - path: shop/shop.implementation.ts
            line: 49
            text: Object.isFrozen
            use:
              kind: read-name
              name: Object
              member: isFrozen
          - path: shop/shop.implementation.ts
            line: 50
            text: Object.is
            use:
              kind: read-name
              name: Object
              member: is
          - path: shop/shop.implementation.ts
            line: 51
            text: Object.assign
            use:
              kind: read-name
              name: Object
              member: assign
          - path: shop/shop.implementation.ts
            line: 52
            text: BigInt.asIntN
            use:
              kind: read-name
              name: BigInt
              member: asIntN
          - path: shop/shop.implementation.ts
            line: 53
            text: BigInt.asUintN
            use:
              kind: read-name
              name: BigInt
              member: asUintN
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Other globals, and a global that the code keeps as a value, are impure
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses:
          - path: shop/shop.implementation.ts
            line: 1
            text: fetch
            use:
              kind: called-name
              name: fetch
          - path: shop/shop.implementation.ts
            line: 2
            text: Date
            use:
              kind: made-name
              name: Date
          - path: shop/shop.implementation.ts
            line: 3
            text: isNaN
            use:
              kind: made-name
              name: isNaN
          - path: shop/shop.implementation.ts
            line: 4
            text: Date.now
            use:
              kind: read-name
              name: Date
              member: now
          - path: shop/shop.implementation.ts
            line: 5
            text: Math.random
            use:
              kind: read-name
              name: Math
              member: random
          - path: shop/shop.implementation.ts
            line: 6
            text: Math.sin
            use:
              kind: read-name
              name: Math
              member: sin
          - path: shop/shop.implementation.ts
            line: 7
            text: crypto.randomUUID
            use:
              kind: read-name
              name: crypto
              member: randomUUID
          - path: shop/shop.implementation.ts
            line: 8
            text: Map.groupBy
            use:
              kind: read-name
              name: Map
              member: groupBy
          - path: shop/shop.implementation.ts
            line: 9
            text: isNaN.length
            use:
              kind: read-name
              name: isNaN
              member: length
          - path: shop/shop.implementation.ts
            line: 10
            text: Math
            use:
              kind: value-name
              name: Math
          - path: shop/shop.implementation.ts
            line: 11
            text: isNaN
            use:
              kind: value-name
              name: isNaN
          - path: shop/shop.implementation.ts
            line: 12
            text: performance
            use:
              kind: value-name
              name: performance
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.implementation.ts:1
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: fetch'
      - place: shop/shop.implementation.ts:2
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: Must not read the clock, because the same input must always give the same output
        fix: Add the time to the input of the operation in the contract, and read it from the input
        details:
          - '  cause: Date'
      - place: shop/shop.implementation.ts:3
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: isNaN'
      - place: shop/shop.implementation.ts:4
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: Must not read the clock, because the same input must always give the same output
        fix: Add the time to the input of the operation in the contract, and read it from the input
        details:
          - '  cause: Date.now'
      - place: shop/shop.implementation.ts:5
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: Must not make a random value, because the same input must always give the same output
        fix: Add the random value to the input of the operation in the contract, and read it from the input
        details:
          - '  cause: Math.random'
      - place: shop/shop.implementation.ts:6
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: Must not use a member of Math that is not exact
        fix: Use the methods of Decimal, such as add, multiply and divide
        details:
          - '  cause: Math.sin'
      - place: shop/shop.implementation.ts:7
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: Must not make a random value, because the same input must always give the same output
        fix: Add the random value to the input of the operation in the contract, and read it from the input
        details:
          - '  cause: crypto.randomUUID'
      - place: shop/shop.implementation.ts:8
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: Map.groupBy'
      - place: shop/shop.implementation.ts:9
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: isNaN.length'
      - place: shop/shop.implementation.ts:10
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: Math'
      - place: shop/shop.implementation.ts:11
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: isNaN'
      - place: shop/shop.implementation.ts:12
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: Must not read the clock, because the same input must always give the same output
        fix: Add the time to the input of the operation in the contract, and read it from the input
        details:
          - '  cause: performance'
      """

  Scenario: Texts that reach no impure member are pure
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses:
          - path: shop/shop.implementation.ts
            line: 1
            text: '"cost"'
            use:
              kind: text
              text: cost
              key: true
          - path: shop/shop.implementation.ts
            line: 2
            text: '"stack"'
            use:
              kind: text
              text: stack
              key: false
          - path: shop/shop.implementation.ts
            line: 3
            text: list[index]
            use:
              kind: typed
              fits: true
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Texts, keys and constructs that are impure
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses:
          - path: shop/shop.implementation.ts
            line: 1
            text: '"stack"'
            use:
              kind: text
              text: stack
              key: true
          - path: shop/shop.implementation.ts
            line: 2
            text: '"the constructor"'
            use:
              kind: text
              text: the constructor
              key: false
          - path: shop/shop.implementation.ts
            line: 3
            text: value[key]
            use:
              kind: typed
              fits: false
          - path: shop/shop.implementation.ts
            line: 4
            text: list.at(index)
            use:
              kind: construct
              name: CallExpression
          - path: shop/shop.implementation.ts
            line: 5
            text: let n = 0;
            use:
              kind: construct
              name: VariableStatement
          - path: shop/shop.implementation.ts
            line: 6
            text: debugger;
            use:
              kind: construct
              name: DebuggerStatement
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.implementation.ts:1
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: "stack"'
      - place: shop/shop.implementation.ts:2
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: "the constructor"'
      - place: shop/shop.implementation.ts:3
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: Must not read a computed text key
        fix: Read a key with valueOf(record, key) from the runtime, and an item with list[index]
        details:
          - '  cause: value[key]'
      - place: shop/shop.implementation.ts:4
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: Must not read an item with at and an index that is not a number
        fix: Read the item with list[index]
        details:
          - '  cause: list.at(index)'
      - place: shop/shop.implementation.ts:5
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: Must keep no value between calls
        fix: Move the declaration into the function, or declare it with const
        details:
          - '  cause: let n = 0;'
      - place: shop/shop.implementation.ts:6
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: debugger;'
      """

  Scenario: Only the first impure use of a line is a problem, and the problems are in the order of the lines
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses:
          - path: shop/shop.implementation.ts
            line: 9
            text: debugger;
            use:
              kind: construct
              name: DebuggerStatement
          - path: shop/shop.implementation.ts
            line: 2
            text: price
            use:
              kind: own-name
              name: price
          - path: shop/shop.implementation.ts
            line: 2
            text: fetch
            use:
              kind: called-name
              name: fetch
          - path: shop/shop.implementation.ts
            line: 2
            text: Date.now
            use:
              kind: read-name
              name: Date
              member: now
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.implementation.ts:2
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: fetch'
      - place: shop/shop.implementation.ts:9
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: debugger;'
      """

  Scenario: A long impure use is cut to 60 characters on one line
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses:
          - path: shop/shop.implementation.ts
            line: 1
            text: |-
              f(
                xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
            use:
              kind: construct
              name: CallExpression
          - path: shop/shop.implementation.ts
            line: 2
            text: |-
              f(
                xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
            use:
              kind: construct
              name: CallExpression
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.implementation.ts:1
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: f( xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'
      - place: shop/shop.implementation.ts:2
        rule: urn:urn-smith:scenario-checking:rule:pure-implementation
        message: 'Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state'
        fix: Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls
        details:
          - '  cause: f( xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx…'
      """

  Scenario: A change that a scenario catches, and one that did not run, give no problem
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants:
            - path: shop/shop.implementation.ts
              shown: shop/shop.implementation.ts
              line: 7
              function: half
              from: '0'
              to: '1'
              occurrence: 1
              survived: false
            - path: shop/shop.implementation.ts
              shown: shop/shop.implementation.ts
              line: 7
              function: half
              from: '0'
              to: '1'
              occurrence: 1
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A change that all scenarios pass with is a problem
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants:
            - path: shop/shop.implementation.ts
              shown: shop/shop.implementation.ts
              line: 7
              function: half
              from: '0'
              to: '1'
              occurrence: 1
              survived: true
            - path: shop/shop.implementation.ts
              shown: shop/shop.implementation.ts
              line: 9
              function: half
              from: a < b
              to: a <= b
              occurrence: 2
              survived: true
      """
    Then the output is "result":
      """
      - place: shop/shop.implementation.ts:7
        rule: urn:urn-smith:scenario-checking:rule:killed-mutant
        message: Must make a scenario fail when this line of the implementation changes
        fix: Add a scenario that the changed line gives a wrong answer to
        details:
          - '  change: `0` to `1`'
      - place: shop/shop.implementation.ts:9
        rule: urn:urn-smith:scenario-checking:rule:killed-mutant
        message: Must make a scenario fail when this line of the implementation changes
        fix: Add a scenario that the changed line gives a wrong answer to
        details:
          - '  change: `a < b` to `a <= b`'
      """

  Scenario: A waiver accepts its change
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers:
            - path: shop/shop.implementation.ts
              waiver:
                line: 1
                function: half
                from: '0'
                to: '1'
                occurrence: 1
                reason: The half is whole
          mutants:
            - path: shop/shop.implementation.ts
              shown: shop/shop.implementation.ts
              line: 7
              function: half
              from: '0'
              to: '1'
              occurrence: 1
              survived: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A waiver of a change that did not run is left alone
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers:
            - path: shop/shop.implementation.ts
              waiver:
                line: 1
                function: half
                from: '0'
                to: '1'
                occurrence: 1
                reason: The half is whole
          mutants:
            - path: shop/shop.implementation.ts
              shown: shop/shop.implementation.ts
              line: 7
              function: half
              from: '0'
              to: '1'
              occurrence: 1
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A waiver of a change that a scenario catches is not needed
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers:
            - path: shop/shop.implementation.ts
              waiver:
                line: 5
                function: half
                from: '0'
                to: '1'
                occurrence: 1
                reason: The half is whole
          mutants:
            - path: shop/shop.implementation.ts
              shown: shop/shop.implementation.ts
              line: 7
              function: half
              from: '0'
              to: '1'
              occurrence: 1
              survived: false
      """
    Then the output is "result":
      """
      - place: shop/shop.waivers.yaml:5
        rule: urn:urn-smith:scenario-checking:rule:needed-waiver
        message: Must name one change to the implementation that no scenario catches and no other waiver names
        fix: Remove the waiver when a scenario catches the change, or correct its function, file, from, to or occurrence
        details: []
      """

  Scenario: A waiver that matches no change is not needed
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers:
            - path: shop/rules.ts
              waiver:
                line: 1
                function: half
                from: '0'
                to: '1'
                occurrence: 1
                reason: The half is whole
            - path: shop/shop.implementation.ts
              waiver:
                line: 6
                function: price
                from: '0'
                to: '1'
                occurrence: 1
                reason: The half is whole
            - path: shop/shop.implementation.ts
              waiver:
                line: 11
                function: half
                from: '1'
                to: '1'
                occurrence: 1
                reason: The half is whole
            - path: shop/shop.implementation.ts
              waiver:
                line: 16
                function: half
                from: '0'
                to: '2'
                occurrence: 1
                reason: The half is whole
            - path: shop/shop.implementation.ts
              waiver:
                line: 21
                function: half
                from: '0'
                to: '1'
                occurrence: 2
                reason: The half is whole
          mutants:
            - path: shop/shop.implementation.ts
              shown: shop/shop.implementation.ts
              line: 7
              function: half
              from: '0'
              to: '1'
              occurrence: 1
              survived: true
      """
    Then the output is "result":
      """
      - place: shop/shop.waivers.yaml:1
        rule: urn:urn-smith:scenario-checking:rule:needed-waiver
        message: Must name one change to the implementation that no scenario catches and no other waiver names
        fix: Remove the waiver when a scenario catches the change, or correct its function, file, from, to or occurrence
        details: []
      - place: shop/shop.waivers.yaml:6
        rule: urn:urn-smith:scenario-checking:rule:needed-waiver
        message: Must name one change to the implementation that no scenario catches and no other waiver names
        fix: Remove the waiver when a scenario catches the change, or correct its function, file, from, to or occurrence
        details: []
      - place: shop/shop.waivers.yaml:11
        rule: urn:urn-smith:scenario-checking:rule:needed-waiver
        message: Must name one change to the implementation that no scenario catches and no other waiver names
        fix: Remove the waiver when a scenario catches the change, or correct its function, file, from, to or occurrence
        details: []
      - place: shop/shop.waivers.yaml:16
        rule: urn:urn-smith:scenario-checking:rule:needed-waiver
        message: Must name one change to the implementation that no scenario catches and no other waiver names
        fix: Remove the waiver when a scenario catches the change, or correct its function, file, from, to or occurrence
        details: []
      - place: shop/shop.waivers.yaml:21
        rule: urn:urn-smith:scenario-checking:rule:needed-waiver
        message: Must name one change to the implementation that no scenario catches and no other waiver names
        fix: Remove the waiver when a scenario catches the change, or correct its function, file, from, to or occurrence
        details: []
      - place: shop/shop.implementation.ts:7
        rule: urn:urn-smith:scenario-checking:rule:killed-mutant
        message: Must make a scenario fail when this line of the implementation changes
        fix: Add a scenario that the changed line gives a wrong answer to
        details:
          - '  change: `0` to `1`'
      """

  Scenario: A second waiver of the same change is not needed
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers:
            - path: shop/shop.implementation.ts
              waiver:
                line: 1
                function: half
                from: '0'
                to: '1'
                occurrence: 1
                reason: The half is whole
            - path: shop/shop.implementation.ts
              waiver:
                line: 6
                function: half
                from: '0'
                to: '1'
                occurrence: 1
                reason: The half is whole
          mutants:
            - path: shop/shop.implementation.ts
              shown: shop/shop.implementation.ts
              line: 7
              function: half
              from: '0'
              to: '1'
              occurrence: 1
              survived: true
      """
    Then the output is "result":
      """
      - place: shop/shop.waivers.yaml:6
        rule: urn:urn-smith:scenario-checking:rule:needed-waiver
        message: Must name one change to the implementation that no scenario catches and no other waiver names
        fix: Remove the waiver when a scenario catches the change, or correct its function, file, from, to or occurrence
        details: []
      """

  Scenario: An entry that does not have the correct form gets an example
    When I run "urn:urn-smith:scenario-checking:operation:problems-of-run" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed:
            - 3
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      - place: shop/shop.waivers.yaml:3
        rule: urn:urn-smith:scenario-checking:rule:well-formed-waiver
        message: Must be a list in which each waiver has a function, from, to, occurrence and reason, with file as the only other key
        fix: Write each of these keys once with a value that is not empty, and write a whole number from 1 as the occurrence
        example:
          - '- function: half'
          - '  from: "0"'
          - '  to: "1"'
          - '  occurrence: 1'
          - '  reason: The input is an even number, so its half is always whole.'
        details: []
      """
