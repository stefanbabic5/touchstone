# Contract

What anyone who changes or reviews this project has to know.

## Commands

- Build: `dotnet build`
- All tests: `dotnet test`
- Some tests: `dotnet test --filter "FullyQualifiedName~P05"`
- Formatting: `dotnet format --verify-no-changes`

## Invariants

Each rule is proved by the tests whose names start with its id (`P01_…`).

| Id | Rule | Reason |
|---|---|---|
| P-01 | The first 15 minutes are free, 15:00 included. A longer stay is charged from the moment of entry. | A driver who only drops someone off does not pay. |
| P-02 | Every started hour is charged whole: 60:00 is one hour, 60:01 is two. | It is what the price list at the entrance says. |
| P-03 | Each calendar day, by the clock in the garage, has a maximum price. A started hour belongs to the day in which it started. | A long stay has a price that can be foreseen. |
| P-04 | The order is: the daily maximum, then the discount, then one rounding to a whole dinar, with a half rounded up. The discount is between 0 and 100 percent. | Another order, or rounding more than once, gives another price. |
| P-05 | A car leaves only when nothing is due: in the free period, within 15 minutes after a payment (15:00 included), or while the price is not above what was paid. | Nobody leaves without paying, and nobody is charged on the way to the ramp. |
| P-06 | A later payment covers only the difference between the price now and the sum already paid. When nothing is due, a payment is refused. | Nobody pays twice, and an empty payment cannot start a new exit window. |
| P-07 | A ticket is used for one exit only. After it, the ticket can be neither charged nor used. | One ticket would let several cars out. |
| P-08 | The number of occupied places is never below zero or above the capacity. | The sign at the entrance depends on it. |

## Decisions

[docs/decisions.md](../docs/decisions.md)

## Limits

- Do not add a package without asking.
- Do not change a rule above to make a test pass.

## Project checks

- A change of a price needs a test with the exact amount.

## Known traps

None recorded.
