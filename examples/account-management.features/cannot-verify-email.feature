Feature: cannot-verify-email
  True when the account is not pending verification, or has no email address
  Tells a caller why verify-email refuses an account

  Scenario: A pending account with an email address
    When I run "urn:acme:account-management:operation:cannot-verify-email" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: pending-verification
      email-verified: false
      mfa-enabled: false
      failed-login-attempts: 0
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A pending account with no email address
    When I run "urn:acme:account-management:operation:cannot-verify-email" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      account-status: pending-verification
      email-verified: false
      mfa-enabled: false
      failed-login-attempts: 0
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An account that is active already
    When I run "urn:acme:account-management:operation:cannot-verify-email" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: active
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 0
      """
    Then the output is "result":
      """
      true
      """
