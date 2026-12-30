namespace Parking;

/// <summary>Lets cars in, takes payments and lets cars out.</summary>
public sealed class Garage(int capacity, Tariff tariff, TimeZoneInfo zone, TimeProvider clock)
{
    private readonly FeeCalculator _fees = new(tariff, zone);
    private readonly Dictionary<Guid, Ticket> _tickets = [];

    public int OccupiedPlaces { get; private set; }

    public Ticket Enter(decimal discountPercent = 0)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(discountPercent, 0);
        ArgumentOutOfRangeException.ThrowIfGreaterThan(discountPercent, 100);

        if (OccupiedPlaces >= capacity)
        {
            throw new InvalidOperationException("The garage is full.");
        }

        var ticket = new Ticket(Guid.NewGuid(), clock.GetUtcNow(), discountPercent);
        _tickets.Add(ticket.Id, ticket);
        OccupiedPlaces++;

        return ticket;
    }

    /// <summary>What has to be paid now before the car may leave.</summary>
    public decimal AmountDue(Guid ticketId)
    {
        return AmountDue(FindOpen(ticketId), clock.GetUtcNow());
    }

    /// <summary>Pays the whole amount due and returns it.</summary>
    public decimal Pay(Guid ticketId)
    {
        var ticket = FindOpen(ticketId);
        var now = clock.GetUtcNow();
        var due = AmountDue(ticket, now);

        if (due == 0)
        {
            throw new InvalidOperationException("Nothing is due for this ticket.");
        }

        ticket.PaidTotal += due;
        ticket.LastPaidAt = now;

        return due;
    }

    public void Exit(Guid ticketId)
    {
        var ticket = FindOpen(ticketId);
        var now = clock.GetUtcNow();

        if (AmountDue(ticket, now) > 0)
        {
            throw new InvalidOperationException("The stay has to be paid first.");
        }

        ticket.ExitedAt = now;
        OccupiedPlaces--;
    }

    private decimal AmountDue(Ticket ticket, DateTimeOffset now)
    {
        if (now - ticket.LastPaidAt <= tariff.ExitWindow)
        {
            return 0;
        }

        var price = _fees.Calculate(ticket.EnteredAt, now, ticket.DiscountPercent);

        return Math.Max(0, price - ticket.PaidTotal);
    }

    private Ticket FindOpen(Guid ticketId)
    {
        if (!_tickets.TryGetValue(ticketId, out var ticket))
        {
            throw new KeyNotFoundException("There is no such ticket.");
        }

        return ticket.ExitedAt is null
            ? ticket
            : throw new InvalidOperationException("The ticket was already used to leave.");
    }
}
