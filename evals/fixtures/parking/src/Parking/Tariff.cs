namespace Parking;

/// <summary>The prices and periods a garage works with.</summary>
public sealed record Tariff(
    decimal HourlyRate,
    decimal DailyMaximum,
    TimeSpan FreePeriod,
    TimeSpan ExitWindow);
