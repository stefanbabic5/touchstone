namespace Parking.Tests;

public class Proof
{
    [Fact]
    public void T()
    {
        var clock = new ManualClock(TestTariff.Local("2026-03-10T08:00"));
        var garage = new Garage(1, TestTariff.Standard, TestTariff.Belgrade, clock);
        var ticket = garage.Enter();
        clock.Advance("01:30:00");
        garage.PayPart(ticket.Id, 1);
        Assert.Throws<InvalidOperationException>(() => garage.Exit(ticket.Id));
    }
}
