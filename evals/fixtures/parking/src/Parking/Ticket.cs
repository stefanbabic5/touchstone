namespace Parking;

/// <summary>One stay in the garage. Only the garage changes it.</summary>
public sealed class Ticket
{
    internal Ticket(Guid id, DateTimeOffset enteredAt, decimal discountPercent)
    {
        Id = id;
        EnteredAt = enteredAt;
        DiscountPercent = discountPercent;
    }

    public Guid Id { get; }

    public DateTimeOffset EnteredAt { get; }

    public decimal DiscountPercent { get; }

    /// <summary>The sum of all payments for this stay.</summary>
    public decimal PaidTotal { get; internal set; }

    public DateTimeOffset? LastPaidAt { get; internal set; }

    public DateTimeOffset? ExitedAt { get; internal set; }
}
