Feature: additive-problems
  The reasons that a file of Effect additive may change existing behavior, in the order of the checks
  Proves that an additive change only adds

  Scenario: A script that only adds lines
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: false
      surface: "code"
      status: "M"
      schema-additive: true
      dependencies-narrowed: false
      parsed: true
      lines-deleted: false
      head: true
      script: true
      offending: []
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An edited test file
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: true
      surface: "code"
      status: "M"
      schema-additive: true
      dependencies-narrowed: false
      parsed: true
      lines-deleted: false
      head: true
      script: true
      offending: []
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      - "an existing test file was modified or deleted"
      """

  Scenario: An additive schema migration
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: false
      surface: "schema"
      status: "M"
      schema-additive: true
      dependencies-narrowed: false
      parsed: true
      lines-deleted: false
      head: true
      script: true
      offending: []
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A schema migration that does more than add
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: false
      surface: "schema"
      status: "M"
      schema-additive: false
      dependencies-narrowed: false
      parsed: true
      lines-deleted: false
      head: true
      script: true
      offending: []
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      - "the migration does more than add tables, nullable columns, defaulted columns or concurrent indexes"
      """

  Scenario: A schema migration with an edited test
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: true
      surface: "schema"
      status: "M"
      schema-additive: false
      dependencies-narrowed: false
      parsed: true
      lines-deleted: true
      head: true
      script: true
      offending: []
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      - "an existing test file was modified or deleted"
      - "the migration does more than add tables, nullable columns, defaulted columns or concurrent indexes"
      """

  Scenario: A contract has no checker
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: false
      surface: "contract"
      status: "M"
      schema-additive: true
      dependencies-narrowed: false
      parsed: true
      lines-deleted: false
      head: true
      script: true
      offending: []
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      - "no contract checker is configured"
      """

  Scenario: A contract with an edited test
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: true
      surface: "contract"
      status: "M"
      schema-additive: true
      dependencies-narrowed: false
      parsed: true
      lines-deleted: false
      head: true
      script: true
      offending: []
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      - "an existing test file was modified or deleted"
      - "no contract checker is configured"
      """

  Scenario: Dependencies that are only added
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: false
      surface: "deps"
      status: "M"
      schema-additive: true
      dependencies-narrowed: false
      parsed: true
      lines-deleted: false
      head: true
      script: true
      offending: []
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Dependencies that are bumped or removed
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: false
      surface: "deps"
      status: "M"
      schema-additive: true
      dependencies-narrowed: true
      parsed: true
      lines-deleted: true
      head: true
      script: true
      offending: []
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      - "dependencies were bumped or removed, not only added"
      """

  Scenario: A new script that parses
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: false
      surface: "code"
      status: "A"
      schema-additive: true
      dependencies-narrowed: false
      parsed: true
      lines-deleted: true
      head: true
      script: true
      offending: 
        - 3
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A new script that does not parse
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: false
      surface: "code"
      status: "A"
      schema-additive: true
      dependencies-narrowed: false
      parsed: false
      lines-deleted: false
      head: true
      script: true
      offending: []
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      - "the new file could not be parsed"
      """

  Scenario: A new file that is not a script
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: false
      surface: "code"
      status: "A"
      schema-additive: true
      dependencies-narrowed: false
      parsed: false
      lines-deleted: false
      head: true
      script: false
      offending: []
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Deleted lines
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: false
      surface: "code"
      status: "M"
      schema-additive: true
      dependencies-narrowed: false
      parsed: true
      lines-deleted: true
      head: true
      script: true
      offending: []
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      - "existing lines were changed or deleted"
      """

  Scenario: A deleted file
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: false
      surface: "code"
      status: "D"
      schema-additive: true
      dependencies-narrowed: false
      parsed: true
      lines-deleted: false
      head: false
      script: true
      offending: []
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      - "the file was deleted"
      """

  Scenario: A deleted file with deleted lines
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: false
      surface: "code"
      status: "D"
      schema-additive: true
      dependencies-narrowed: false
      parsed: true
      lines-deleted: true
      head: false
      script: true
      offending: []
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      - "existing lines were changed or deleted"
      - "the file was deleted"
      """

  Scenario: Lines that edit behavior outside a flag check
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: false
      surface: "code"
      status: "M"
      schema-additive: true
      dependencies-narrowed: false
      parsed: true
      lines-deleted: false
      head: true
      script: true
      offending: 
        - 4
        - 9
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      - "lines 4, 9 edit existing behavior outside a flag check"
      """

  Scenario: A data file that only adds values
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: false
      surface: "code"
      status: "M"
      schema-additive: true
      dependencies-narrowed: false
      parsed: true
      lines-deleted: false
      head: true
      script: false
      offending: []
      structured: true
      subset: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A data file that changes values
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: false
      surface: "code"
      status: "M"
      schema-additive: true
      dependencies-narrowed: false
      parsed: true
      lines-deleted: false
      head: true
      script: false
      offending: []
      structured: true
      subset: false
      """
    Then the output is "result":
      """
      - "existing values were changed"
      """

  Scenario: A file of another kind
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: false
      surface: "code"
      status: "M"
      schema-additive: true
      dependencies-narrowed: false
      parsed: true
      lines-deleted: false
      head: true
      script: false
      offending: []
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      - "additive changes can only be proven for scripts, JSON, YAML, schema and contracts"
      """

  Scenario: A config file that only adds lines
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: false
      surface: "config"
      status: "M"
      schema-additive: true
      dependencies-narrowed: false
      parsed: true
      lines-deleted: false
      head: true
      script: true
      offending: []
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Every problem of a modified script
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-problems" with:
      """
      tests-touched: true
      surface: "code"
      status: "M"
      schema-additive: true
      dependencies-narrowed: false
      parsed: true
      lines-deleted: true
      head: true
      script: true
      offending: 
        - 1
      structured: false
      subset: true
      """
    Then the output is "result":
      """
      - "an existing test file was modified or deleted"
      - "existing lines were changed or deleted"
      - "lines 1 edit existing behavior outside a flag check"
      """
