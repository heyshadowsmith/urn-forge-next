Feature: destructive-schema
  Each added line, trimmed, that drops, renames, updates or deletes, changes a column type, or adds NOT NULL with no DEFAULT
  Finds the schema changes that lose data or break the code that reads them

  Scenario: A drop, trimmed
    When I run "urn:urn-smith-tools:risk-scan:operation:destructive-schema" with:
      """
      lines:
        - "  DROP TABLE users;  "
      """
    Then the output is "result":
      """
      - "DROP TABLE users;"
      """

  Scenario: Each destructive keyword in any case
    When I run "urn:urn-smith-tools:risk-scan:operation:destructive-schema" with:
      """
      lines:
        - "alter table a rename to b;"
        - "update a set b = 1;"
        - "Delete from a;"
      """
    Then the output is "result":
      """
      - "alter table a rename to b;"
      - "update a set b = 1;"
      - "Delete from a;"
      """

  Scenario: A change of a column type
    When I run "urn:urn-smith-tools:risk-scan:operation:destructive-schema" with:
      """
      lines:
        - "ALTER TABLE a ALTER COLUMN b TYPE text;"
        - "ALTER TABLE a ALTER COLUMN b SET DATA TYPE text;"
        - "ALTER COLUMN b TYPE int;"
      """
    Then the output is "result":
      """
      - "ALTER TABLE a ALTER COLUMN b TYPE text;"
      - "ALTER TABLE a ALTER COLUMN b SET DATA TYPE text;"
      - "ALTER COLUMN b TYPE int;"
      """

  Scenario: NOT NULL with no DEFAULT on an add or an alter
    When I run "urn:urn-smith-tools:risk-scan:operation:destructive-schema" with:
      """
      lines:
        - "ALTER TABLE a ADD COLUMN b int NOT NULL;"
        - "ALTER TABLE a ALTER b SET NOT NULL;"
      """
    Then the output is "result":
      """
      - "ALTER TABLE a ADD COLUMN b int NOT NULL;"
      - "ALTER TABLE a ALTER b SET NOT NULL;"
      """

  Scenario: NOT NULL with a DEFAULT
    When I run "urn:urn-smith-tools:risk-scan:operation:destructive-schema" with:
      """
      lines:
        - "ALTER TABLE a ADD COLUMN b int NOT NULL DEFAULT 0;"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: NOT NULL in a new table
    When I run "urn:urn-smith-tools:risk-scan:operation:destructive-schema" with:
      """
      lines:
        - "CREATE TABLE a (b int NOT NULL);"
        - "  b int NOT NULL,"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A word that only starts with a keyword
    When I run "urn:urn-smith-tools:risk-scan:operation:destructive-schema" with:
      """
      lines:
        - "ALTER TABLE a ADD COLUMN updated_at int;"
        - "-- dropped"
        - "CREATE TABLE deleted_rows (id int);"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: No line
    When I run "urn:urn-smith-tools:risk-scan:operation:destructive-schema" with:
      """
      lines: []
      """
    Then the output is "result":
      """
      []
      """
