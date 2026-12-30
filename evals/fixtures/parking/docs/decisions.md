# Decisions

1. **Money is `decimal`, in dinars.** Prices and payments are whole dinars; only a discount makes fractions, and they are rounded away in the price.
2. **Time comes from a `TimeProvider`.** Nothing reads the system clock directly, so every boundary can be tested.
3. **Durations are measured between moments, days by the clock in the garage.** A stay over a clock change is charged for the hours that really passed.
4. **A refused operation throws and changes nothing.** `InvalidOperationException` for an operation that is not allowed now, `KeyNotFoundException` for an unknown ticket, `ArgumentOutOfRangeException` for an impossible value.
5. **A garage object is used by one caller at a time.** Locking is left to the application around it.
6. **The discount is fixed on entry** and holds for the whole stay.
