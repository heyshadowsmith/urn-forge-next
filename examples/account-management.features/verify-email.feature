Feature: verify-email
  Makes a pending account active once the holder proves they own the email address. Gives the account active, with email-verified true and failed-login-attempts 0
  Grants a session only to an address that someone can reach

  Scenario: A pending account with an email address
    When I run "urn:acme:account-management:operation:verify-email" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: pending-verification
      email-verified: false
      mfa-enabled: false
      failed-login-attempts: 0
      """
    Then the output is "done":
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: active
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 0
      """

  Scenario: A pending account with no email address
    When I run "urn:acme:account-management:operation:verify-email" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      account-status: pending-verification
      email-verified: false
      mfa-enabled: false
      failed-login-attempts: 0
      """
    Then the output is "refused"

  Scenario: An account that is active already
    When I run "urn:acme:account-management:operation:verify-email" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: active
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 0
      """
    Then the output is "refused"

  Scenario: A pending account with 6 failed logins
    When I run "urn:acme:account-management:operation:verify-email" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: pending-verification
      email-verified: false
      mfa-enabled: false
      failed-login-attempts: 6
      """
    Then the output is "done":
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: active
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 0
      """
