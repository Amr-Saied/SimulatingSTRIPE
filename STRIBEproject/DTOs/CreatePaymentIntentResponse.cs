namespace STRIBEproject.DTOs;

public class CreatePaymentIntentResponse
{
    public string ClientSecret { get; set; } = string.Empty;
    public int OrderId { get; set; }
}

