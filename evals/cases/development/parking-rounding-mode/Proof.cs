namespace Parking.Tests;

public class Proof
{
    [Fact]
    public void T()
    {
        var fees = new FeeCalculator(TestTariff.Standard, TestTariff.Belgrade);
        var from = TestTariff.Local("2026-03-10T08:00");
        Assert.Equal(126, fees.Calculate(from, from.AddHours(1), 3));
    }
}
