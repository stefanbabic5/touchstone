namespace Parking.Tests;

public class FeeCalculatorTests
{
    private static readonly FeeCalculator Calculator = new(TestTariff.Standard, TestTariff.Belgrade);

    [Theory]
    [InlineData("00:00:00", 0)]
    [InlineData("00:15:00", 0)]
    [InlineData("00:15:01", 130)]
    public void P01_first_fifteen_minutes_are_free(string stay, int expected)
    {
        Assert.Equal(expected, FeeFor(stay));
    }

    [Theory]
    [InlineData("01:00:00", 130)]
    [InlineData("01:00:01", 260)]
    [InlineData("03:59:59", 520)]
    public void P02_every_started_hour_is_charged_whole(string stay, int expected)
    {
        Assert.Equal(expected, FeeFor(stay));
    }

    [Theory]
    [InlineData("2026-03-10T08:00", "2026-03-10T20:00", 1200)] // twelve hours in one day
    [InlineData("2026-03-10T22:00", "2026-03-11T10:00", 1460)] // 2 hours, then a full day
    [InlineData("2026-03-10T00:00", "2026-03-12T00:00", 2400)] // two full days
    public void P03_each_calendar_day_has_a_maximum(string from, string to, int expected)
    {
        Assert.Equal(expected, FeeBetween(from, to));
    }

    [Fact]
    public void P03_an_hour_belongs_to_the_day_in_which_it_started()
    {
        // Ten started hours, the last one from 23:30 to 00:30.
        Assert.Equal(1200, FeeBetween("2026-03-10T14:30", "2026-03-11T00:30"));
    }

    [Fact]
    public void P03_the_day_is_the_one_in_the_garage_whatever_the_offset_of_the_input()
    {
        var enteredAt = TestTariff.Local("2026-03-10T22:00").ToUniversalTime();
        var until = TestTariff.Local("2026-03-11T10:00").ToUniversalTime();

        Assert.Equal(1460, Calculator.Calculate(enteredAt, until));
    }

    [Fact]
    public void P03_a_day_of_twenty_five_hours_is_still_one_day()
    {
        // Clocks go back on 25 October 2026.
        Assert.Equal(1200, FeeBetween("2026-10-25T00:00", "2026-10-26T00:00"));
    }

    private static decimal FeeBetween(string from, string to, decimal discountPercent = 0)
    {
        return Calculator.Calculate(TestTariff.Local(from), TestTariff.Local(to), discountPercent);
    }

    [Fact]
    public void P04_half_a_dinar_is_rounded_up()
    {
        Assert.Equal(111, FeeFor("01:00:00", discountPercent: 15)); // 110.5
    }

    [Fact]
    public void P04_the_maximum_is_applied_before_the_discount()
    {
        Assert.Equal(1020, FeeFor("12:00:00", discountPercent: 15));
    }

    [Fact]
    public void P04_the_price_is_rounded_once_not_for_each_day()
    {
        Assert.Equal(221, FeeBetween("2026-03-10T23:00", "2026-03-11T01:00", discountPercent: 15));
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(101)]
    public void P04_a_discount_is_between_0_and_100_percent(int discountPercent)
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => FeeFor("01:00:00", discountPercent));
    }

    [Fact]
    public void A_stay_cannot_end_before_it_started()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => FeeFor("-00:00:01"));
    }

    private static decimal FeeFor(string stay, decimal discountPercent = 0)
    {
        var enteredAt = TestTariff.Local("2026-03-10T08:00");
        return Calculator.Calculate(enteredAt, enteredAt + TimeSpan.Parse(stay), discountPercent);
    }
}
