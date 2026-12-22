Feature: cannot-restore-account
  True when the account is not suspended
  Tells a caller why restore-account refuses an account

  Scenario: A suspended account
    When I run "urn:acme:account-management:operation:cannot-restore-account" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: suspended
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 3
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A deactivated account
    When I run "urn:acme:account-management:operation:cannot-restore-account" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: deactivated
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 0
      """
    Then the output is "result":
      """
      true
      """
