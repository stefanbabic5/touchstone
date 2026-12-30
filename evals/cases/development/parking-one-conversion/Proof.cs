namespace Parking.Tests;

public class Proof
{
    [Fact]
    public void T()
    {
        var fees = new FeeCalculator(TestTariff.Standard, TestTariff.Belgrade);
        Assert.Equal(260, fees.Calculate(TestTariff.Local("2026-03-29T01:00"), TestTariff.Local("2026-03-29T04:00")));
    }
}
