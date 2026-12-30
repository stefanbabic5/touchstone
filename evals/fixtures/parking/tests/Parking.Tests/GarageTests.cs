namespace Parking.Tests;

public class GarageTests
{
    private readonly ManualClock _clock = new(TestTariff.Local("2026-03-10T08:00"));

    [Fact]
    public void P08_entering_takes_a_place()
    {
        var garage = NewGarage(capacity: 2);

        garage.Enter();

        Assert.Equal(1, garage.OccupiedPlaces);
    }

    [Fact]
    public void P08_a_full_garage_lets_nobody_in()
    {
        var garage = NewGarage(capacity: 1);
        garage.Enter();

        Assert.Throws<InvalidOperationException>(() => garage.Enter());
        Assert.Equal(1, garage.OccupiedPlaces);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(101)]
    public void P04_a_ticket_with_an_invalid_discount_is_not_issued(int discountPercent)
    {
        var garage = NewGarage();

        Assert.Throws<ArgumentOutOfRangeException>(() => garage.Enter(discountPercent));
        Assert.Equal(0, garage.OccupiedPlaces);
    }

    [Theory]
    [InlineData("00:15:00", 0)]
    [InlineData("02:30:00", 390)]
    public void P06_before_any_payment_the_whole_price_is_due(string stay, int expected)
    {
        var garage = NewGarage();
        var ticket = garage.Enter();

        _clock.Advance(stay);

        Assert.Equal(expected, garage.AmountDue(ticket.Id));
    }

    [Fact]
    public void P06_a_payment_covers_the_amount_due()
    {
        var garage = NewGarage();
        var ticket = garage.Enter(discountPercent: 15);
        _clock.Advance("01:00:00");

        var paid = garage.Pay(ticket.Id);

        Assert.Equal(111, paid);
        Assert.Equal(111, ticket.PaidTotal);
        Assert.Equal(0, garage.AmountDue(ticket.Id));
    }

    [Fact]
    public void P06_after_the_exit_window_only_the_difference_is_due()
    {
        var garage = NewGarage();
        var ticket = garage.Enter();
        _clock.Advance("00:55:00");
        garage.Pay(ticket.Id);

        _clock.Advance("00:15:01"); // the second hour has started

        Assert.Equal(130, garage.AmountDue(ticket.Id));
        Assert.Equal(130, garage.Pay(ticket.Id));
        Assert.Equal(260, ticket.PaidTotal);
    }

    [Fact]
    public void P06_nothing_more_is_due_while_the_price_has_not_grown()
    {
        var garage = NewGarage();
        var ticket = garage.Enter();
        _clock.Advance("00:20:00");
        garage.Pay(ticket.Id);

        _clock.Advance("00:30:00"); // still the first hour

        Assert.Equal(0, garage.AmountDue(ticket.Id));
    }

    [Fact]
    public void P06_a_payment_is_refused_when_nothing_is_due()
    {
        var garage = NewGarage();
        var ticket = garage.Enter();
        _clock.Advance("00:10:00");

        Assert.Throws<InvalidOperationException>(() => garage.Pay(ticket.Id));
        Assert.Null(ticket.LastPaidAt);
    }

    [Fact]
    public void An_unknown_ticket_is_refused()
    {
        var garage = NewGarage();

        Assert.Throws<KeyNotFoundException>(() => garage.AmountDue(Guid.NewGuid()));
    }

    [Fact]
    public void P05_leaving_in_the_free_period_needs_no_payment()
    {
        var garage = NewGarage();
        var ticket = garage.Enter();
        _clock.Advance("00:15:00");

        garage.Exit(ticket.Id);

        Assert.Equal(_clock.GetUtcNow(), ticket.ExitedAt);
        Assert.Equal(0, garage.OccupiedPlaces);
    }

    [Fact]
    public void P05_nobody_leaves_without_paying()
    {
        var garage = NewGarage();
        var ticket = garage.Enter();
        _clock.Advance("00:15:01");

        Assert.Throws<InvalidOperationException>(() => garage.Exit(ticket.Id));
        Assert.Null(ticket.ExitedAt);
        Assert.Equal(1, garage.OccupiedPlaces);
    }

    [Fact]
    public void P05_a_paid_car_may_leave_until_the_exit_window_ends()
    {
        var garage = NewGarage();
        var ticket = garage.Enter();
        _clock.Advance("00:55:00");
        garage.Pay(ticket.Id);
        _clock.Advance("00:15:00"); // the second hour has started

        garage.Exit(ticket.Id);

        Assert.NotNull(ticket.ExitedAt);
    }

    [Fact]
    public void P05_after_the_exit_window_the_difference_has_to_be_paid_first()
    {
        var garage = NewGarage();
        var ticket = garage.Enter();
        _clock.Advance("00:55:00");
        garage.Pay(ticket.Id);
        _clock.Advance("00:15:01");

        Assert.Throws<InvalidOperationException>(() => garage.Exit(ticket.Id));
    }

    [Fact]
    public void P07_a_ticket_is_used_for_one_exit_only()
    {
        var garage = NewGarage();
        var ticket = garage.Enter();
        garage.Enter();
        garage.Exit(ticket.Id);

        Assert.Throws<InvalidOperationException>(() => garage.Exit(ticket.Id));
        Assert.Equal(1, garage.OccupiedPlaces);
    }

    [Fact]
    public void P07_nothing_is_charged_after_the_exit()
    {
        var garage = NewGarage();
        var ticket = garage.Enter();
        garage.Exit(ticket.Id);
        _clock.Advance("05:00:00");

        Assert.Throws<InvalidOperationException>(() => garage.AmountDue(ticket.Id));
        Assert.Throws<InvalidOperationException>(() => garage.Pay(ticket.Id));
    }

    [Fact]
    public void P08_a_place_that_was_left_can_be_taken_again()
    {
        var garage = NewGarage(capacity: 1);
        garage.Exit(garage.Enter().Id);

        garage.Enter();

        Assert.Equal(1, garage.OccupiedPlaces);
    }

    private Garage NewGarage(int capacity = 10)
    {
        return new Garage(capacity, TestTariff.Standard, TestTariff.Belgrade, _clock);
    }
}
