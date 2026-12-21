Feature: additive-schema
  True when each statement of the file, after comments, creates a table, adds a column that is not NOT NULL with no DEFAULT, or creates an index concurrently
  Lets a schema change that only adds count as additive

  Scenario: A new table
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-schema" with:
      """
      text: "CREATE TABLE a (id int);"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A comment and a new table on many lines
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-schema" with:
      """
      text: "-- add a table\ncreate   table a (\n  id int\n);\n"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A new column
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-schema" with:
      """
      text: "ALTER TABLE a ADD COLUMN b int;"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A new column with no COLUMN word
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-schema" with:
      """
      text: "ALTER TABLE a ADD b int;"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A new column that is NOT NULL
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-schema" with:
      """
      text: "ALTER TABLE a ADD COLUMN b int NOT NULL;"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A new column that is NOT NULL with a DEFAULT
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-schema" with:
      """
      text: "ALTER TABLE a ADD COLUMN b int NOT NULL DEFAULT 0;"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An index made concurrently
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-schema" with:
      """
      text: "CREATE INDEX CONCURRENTLY i ON a (b);\nCREATE UNIQUE INDEX CONCURRENTLY j ON a (c);"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An index that locks the table
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-schema" with:
      """
      text: "CREATE INDEX i ON a (b);"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A drop after a new table
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-schema" with:
      """
      text: "CREATE TABLE a (id int);\nDROP TABLE b;"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A file of only comments
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-schema" with:
      """
      text: "-- nothing yet\n"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A statement that only mentions CREATE TABLE later
    When I run "urn:urn-smith-tools:risk-scan:operation:additive-schema" with:
      """
      text: "SELECT 1; CREATE TABLE a (id int);"
      """
    Then the output is "result":
      """
      false
      """
