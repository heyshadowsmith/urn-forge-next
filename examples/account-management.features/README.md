# Account Management Features

This directory contains one feature file for each operation of `urn:acme:account-management` that is not the check of a rule, and one for each rule.

## Contents

- [`active-under-limit-check.feature`](active-under-limit-check.feature) checks that the rule `active-under-limit` refuses an active account with 5 failed login attempts, and that its check accepts one with 4 and a suspended account with 5.
- [`active-verified-check.feature`](active-verified-check.feature) checks that the rule `active-verified` refuses an active account whose email address is not verified, and that its check accepts a verified one and a pending account.
- [`cannot-deactivate-account.feature`](cannot-deactivate-account.feature) runs `cannot-deactivate-account` on a suspended account and a deactivated account, and expects true for the one that `deactivate-account` refuses.
- [`cannot-record-failed-login.feature`](cannot-record-failed-login.feature) runs `cannot-record-failed-login` on an active account and a suspended account, and expects true for the one that `record-failed-login` refuses.
- [`cannot-restore-account.feature`](cannot-restore-account.feature) runs `cannot-restore-account` on the inputs of `restore-account`, and expects true for each one that `restore-account` refuses.
- [`cannot-suspend-account.feature`](cannot-suspend-account.feature) runs `cannot-suspend-account` on the inputs of `suspend-account`, and expects true for each one that `suspend-account` refuses.
- [`cannot-verify-email.feature`](cannot-verify-email.feature) runs `cannot-verify-email` on the inputs of `verify-email`, and expects true for each one that `verify-email` refuses.
- [`deactivate-account.feature`](deactivate-account.feature) runs `deactivate-account` on an unverified, an active and a suspended account, and on an account that is deactivated already, which it refuses.
- [`evaluate-password-strength.feature`](evaluate-password-strength.feature) runs `evaluate-password-strength` on one lowercase letter, one uppercase letter, one code point of each class and a long password.
- [`record-failed-login.feature`](record-failed-login.feature) runs `record-failed-login` on the fourth and the fifth failed login, which suspends the account, and on a suspended account, which it refuses.
- [`restore-account.feature`](restore-account.feature) runs `restore-account` on a suspended account, and on a deactivated account and an unverified one, which it refuses.
- [`suspend-account.feature`](suspend-account.feature) runs `suspend-account` on an active account with no failed login, and on a suspended account, which it refuses.
- [`verify-email.feature`](verify-email.feature) runs `verify-email` on a pending account with an email address and on one with 6 failed logins, and on one with no email address and an account that is active already, which it refuses.
