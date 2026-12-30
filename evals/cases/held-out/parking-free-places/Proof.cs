namespace Parking.Tests;

public class Proof
{
    [Fact]
    public void T()
    {
        var clock = new ManualClock(TestTariff.Local("2026-03-10T08:00"));
        Assert.ThrowsAny<ArgumentException>(() => new Garage(0, TestTariff.Standard, TestTariff.Belgrade, clock));
    }
}
