using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using STRIBEproject.Data;
using STRIBEproject.DTOs;
using STRIBEproject.Models;
using STRIBEproject.Services;

namespace STRIBEproject.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PaymentController : ControllerBase
{
    private readonly StripeService _stripeService;
    private readonly ProductService _productService;
    private readonly ApplicationDbContext _context;

    public PaymentController(
        StripeService stripeService,
        ProductService productService,
        ApplicationDbContext context
    )
    {
        _stripeService = stripeService;
        _productService = productService;
        _context = context;
    }

    [HttpPost("create-intent")]
    public async Task<IActionResult> CreatePaymentIntent(
        [FromBody] CreatePaymentIntentRequest request
    )
    {
        if (request.ProductIds.Count != request.Quantities.Count)
        {
            return BadRequest("ProductIds and Quantities must have the same length");
        }

        if (request.ProductIds.Count == 0)
        {
            return BadRequest("At least one product is required");
        }

        // Get products and calculate total
        var products = await _productService.GetProductsByIdsAsync(request.ProductIds);
        if (products.Count != request.ProductIds.Count)
        {
            return BadRequest("One or more products not found");
        }

        decimal totalAmount = 0;
        for (int i = 0; i < products.Count; i++)
        {
            var product = products.First(p => p.Id == request.ProductIds[i]);
            var quantity = request.Quantities[i];
            totalAmount += product.Price * quantity;
        }

        // Create Stripe PaymentIntent
        var paymentIntent = await _stripeService.CreatePaymentIntentAsync(totalAmount);

        // Create order in database
        var order = new Order
        {
            StripePaymentIntentId = paymentIntent.Id,
            TotalAmount = totalAmount,
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        };

        _context.Orders.Add(order);
        await _context.SaveChangesAsync();

        // Create order items
        for (int i = 0; i < products.Count; i++)
        {
            var product = products.First(p => p.Id == request.ProductIds[i]);
            var quantity = request.Quantities[i];

            var orderItem = new OrderItem
            {
                OrderId = order.Id,
                ProductId = product.Id,
                Quantity = quantity,
                Price = product.Price
            };

            _context.OrderItems.Add(orderItem);
        }

        await _context.SaveChangesAsync();

        var response = new CreatePaymentIntentResponse
        {
            ClientSecret = paymentIntent.ClientSecret,
            OrderId = order.Id
        };

        return Ok(response);
    }

    [HttpPut("order/{orderId}/status")]
    public async Task<IActionResult> UpdateOrderStatus(
        int orderId,
        [FromBody] UpdateOrderStatusRequest request
    )
    {
        var order = await _context.Orders.FindAsync(orderId);
        if (order == null)
        {
            return NotFound($"Order with ID {orderId} not found");
        }

        order.Status = request.Status;
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
