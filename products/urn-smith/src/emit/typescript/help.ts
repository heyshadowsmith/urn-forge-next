export const CODE_NOTES = `  import { priceLine } from "./billing.generated.ts";
  import type { BillingImplementation } from "./billing.generated.ts";
  import { Decimal } from "./runtime.ts";

  export const implementation: BillingImplementation = {
    priceLine: (line) => line["unit-price"].multiply(line.count).divide(Decimal.of("1"), 2, "half-up"),
    placeOrder: {
      placed: (input) => ({ status: "open", total: input.lines.map((line) => priceLine(line)).reduce((sum, price) => sum.add(price), Decimal.of("0")) }),
    },
    isTooLong: (input) => input.lines.length > 20,
  };

- The operation price-line is the function priceLine, and the output turned-down is turnedDown. A property keeps its name: line["unit-price"].
- An operation with one output is a function. With more outputs, it has a function for each output that gives a value, such as placed. Here isTooLong decides on the refusal, so placed does not look at it again.
- To use another operation, import it from <domain>.generated.ts, as priceLine here.
- Each number is a Decimal, and never a plain number. Its methods are add, negate, multiply, divide, pow, sqrt, compare, equals and toFixed.
    subtract:          a.add(b.negate())
    round to cents:    a.divide(Decimal.of("1"), 2, "half-up"), or down, up, floor, ceiling, half-even
    Leave the rounding out when no input can need it, because no scenario can then notice it.
    compare:           a.compare(b) > 0 when a is more than b. It gives -1, 0 or 1
    never more than b: a.compare(b) > 0 ? b : a
    never less than b: a.compare(b) < 0 ? b : a
    the first of a list by some order: [...list].sort(order)[0]!
- Write the last three in just this form. verify accepts them, and it can refuse another form that gives the same answers, such as an early return that changes no answer. When b is a number, give it a name first, such as const zero = Decimal.of("0").
- Give back plain values, with no cast and no any. The commands check them, and the finished app does not.
- A value that you worked out must be checked before you pass it to another operation: priceLine(parseOrFail(LineSchema, { count, "unit-price": price }, "urn:acme:billing:operation:place-order")). The last text is the operation that you are in. parseOrFail comes from ./runtime.ts, and LineSchema from ./billing.generated.ts.
- A helper function that gets an order has the type OrderFields for it. One that makes an order has the type UncheckedOrder for its result. Both are in <domain>.generated.ts.
- An optional property that is not there is undefined. To take one away, give it undefined: { ...order, receipt: undefined }.
- When a rule or the state says that an optional property is there, write order.receipt! and no test for undefined, because no scenario can reach that test. A refusal that needs it tests the state first, in the same operation: order.status !== "paid" || day <= order["paid-on"]!
- The same input must always give the same answer: no clock, no random value, no package, no localeCompare. Add the time to the input when you need it.
- A value for each choice, such as a price for each zone: zone === "centre" ? centre : zone === "station" ? station : harbour. verify refuses a computed key such as prices[zone].
- Never change an input: the commands freeze it, and the finished app gives the object of the caller. Copy a list before you sort it: [...input.lines].sort(...).
- Dates are texts such as "2026-12-31", and a < b is true when a is the earlier one. For that, both need the same definition, or one that narrows the other. Count with the functions of ./core.generated.ts: daysBetween({ start, end }) gives a Decimal, below zero when end is the earlier one. addDays({ date, days }) and addMonths({ date, months, "missing-day": "last-day" }) give a date, and fail when it falls after the year 9999.
- Time zones, hashes and letter case: see the functions of core.generated.ts.`;

export const APP_NOTES = `- Check a value from outside one time, where it comes in, such as a form or saved data: parse(OrderSchema, data), from ./runtime.ts. After that, the finished app trusts it.
- Never force a type, such as "total as Money", also when the tests of the app pass. No command reads the app, so that value goes into the functions unchecked.
- A value that the app works out itself, such as a sum, has no checked type. Make it an operation of the contract. Then verify tests it, and its answer fits the next operation with no cast.
- In the tests of the app, call setFullChecks(true) first, from ./runtime.ts. Each function then refuses an input or an answer that breaks the contract. Leave it out of the app itself, which stays fast without it.
- Do not copy a number of the contract into the app. Get it from an operation, so that there is one place to change it.`;

export const TYPE_NOTES = `Give a plain value, and test scenarios and test inputs check it. No cast is allowed, so no "as Money" and no any.
A checked value of one definition is not a value of another one. To use money as a balance: parseOrFail(BalanceSchema, amount, "<URN of this operation>"), with parseOrFail from ./runtime.ts and BalanceSchema from ./<domain>.generated.ts.
A helper function that gets an order has the type OrderFields for it, and one that makes an order has the type UncheckedOrder for its result.`;

export const PURE_NOTES = `Not allowed: Date and the clock, random values, files, the network, packages, localeCompare, toLocale..., x[key] with a computed text key, .map(Number), and a value that one call keeps for the next.
Allowed: the files beside it, strings, arrays, objects, Map, Set, JSON, RegExp, and exact Math such as Math.floor.
The time or a random value: add it to the input of the operation in the contract.
A computed key: valueOf(record, key), from ./runtime.ts.
The order of two texts: a < b.`;
