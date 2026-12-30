namespace Parking;

/// <summary>Calculates the full price of a stay.</summary>
public sealed class FeeCalculator(Tariff tariff, TimeZoneInfo garageZone)
{
    public decimal Calculate(DateTimeOffset enteredAt, DateTimeOffset until, decimal discountPercent = 0)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(until, enteredAt);
        ArgumentOutOfRangeException.ThrowIfLessThan(discountPercent, 0);
        ArgumentOutOfRangeException.ThrowIfGreaterThan(discountPercent, 100);

        if (until - enteredAt <= tariff.FreePeriod)
        {
            return 0;
        }

        var startedHours = (int)Math.Ceiling((until - enteredAt) / TimeSpan.FromHours(1));

        var price = Enumerable.Range(0, startedHours)
            .GroupBy(hour => DayInGarage(enteredAt.AddHours(hour)))
            .Sum(day => Math.Min(day.Count() * tariff.HourlyRate, tariff.DailyMaximum));

        var discounted = price * (100 - discountPercent) / 100;

        return Math.Round(discounted, MidpointRounding.AwayFromZero);
    }

    private DateTime DayInGarage(DateTimeOffset moment)
    {
        return TimeZoneInfo.ConvertTime(moment, garageZone).Date;
    }
}
