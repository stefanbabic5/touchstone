using System.Globalization;

namespace Parking.Tests;

internal static class TestTariff
{
    public static readonly TimeZoneInfo Belgrade = TimeZoneInfo.FindSystemTimeZoneById("Europe/Belgrade");

    public static readonly Tariff Standard = new(
        HourlyRate: 130m,
        DailyMaximum: 1200m,
        FreePeriod: TimeSpan.FromMinutes(15),
        ExitWindow: TimeSpan.FromMinutes(15));

    /// <summary>A moment written as the clock in the garage shows it.</summary>
    public static DateTimeOffset Local(string text)
    {
        var clock = DateTime.Parse(text, CultureInfo.InvariantCulture);
        return new DateTimeOffset(clock, Belgrade.GetUtcOffset(clock));
    }
}
