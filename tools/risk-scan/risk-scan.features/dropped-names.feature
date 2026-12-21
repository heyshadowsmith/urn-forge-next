Feature: dropped-names
  The tables and columns that DROP TABLE and DROP COLUMN lines drop, in their order
  Names what a migration drops so the shell can find code that still reads it

  Scenario: No line
    When I run "urn:urn-smith-tools:risk-scan:operation:dropped-names" with:
      """
      lines: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A dropped table
    When I run "urn:urn-smith-tools:risk-scan:operation:dropped-names" with:
      """
      lines: 
        - "DROP TABLE users;"
      """
    Then the output is "result":
      """
      - "users"
      """

  Scenario: A dropped column
    When I run "urn:urn-smith-tools:risk-scan:operation:dropped-names" with:
      """
      lines: 
        - "ALTER TABLE a DROP COLUMN email;"
      """
    Then the output is "result":
      """
      - "email"
      """

  Scenario: IF EXISTS
    When I run "urn:urn-smith-tools:risk-scan:operation:dropped-names" with:
      """
      lines: 
        - "DROP TABLE IF EXISTS old_users;"
      """
    Then the output is "result":
      """
      - "old_users"
      """

  Scenario: A quoted name
    When I run "urn:urn-smith-tools:risk-scan:operation:dropped-names" with:
      """
      lines: 
        - "DROP TABLE \"Users\";"
      """
    Then the output is "result":
      """
      - "Users"
      """

  Scenario: Lower case
    When I run "urn:urn-smith-tools:risk-scan:operation:dropped-names" with:
      """
      lines: 
        - "drop column if exists name;"
      """
    Then the output is "result":
      """
      - "name"
      """

  Scenario: Two drops on one line
    When I run "urn:urn-smith-tools:risk-scan:operation:dropped-names" with:
      """
      lines: 
        - "DROP TABLE a; DROP TABLE b;"
      """
    Then the output is "result":
      """
      - "a"
      - "b"
      """

  Scenario: Drops in line order
    When I run "urn:urn-smith-tools:risk-scan:operation:dropped-names" with:
      """
      lines: 
        - "DROP TABLE b;"
        - "CREATE TABLE c (id int);"
        - "DROP COLUMN a;"
      """
    Then the output is "result":
      """
      - "b"
      - "a"
      """

  Scenario: A dropped index is not a table
    When I run "urn:urn-smith-tools:risk-scan:operation:dropped-names" with:
      """
      lines: 
        - "DROP INDEX users_email;"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A word that ends in drop
    When I run "urn:urn-smith-tools:risk-scan:operation:dropped-names" with:
      """
      lines: 
        - "SELECT backdrop TABLE x;"
      """
    Then the output is "result":
      """
      []
      """
