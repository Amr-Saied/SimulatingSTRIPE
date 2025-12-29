namespace STRIBEproject.DTOs;

public class CreatePaymentIntentRequest
{
    public List<int> ProductIds { get; set; } = new();
    public List<int> Quantities { get; set; } = new();
}

