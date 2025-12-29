using Microsoft.EntityFrameworkCore;
using STRIBEproject.Models;

namespace STRIBEproject.Data;

public static class DbInitializer
{
    public static async Task InitializeAsync(ApplicationDbContext context)
    {
        // Ensure database is created
        await context.Database.EnsureCreatedAsync();

        // Check if products already exist
        if (await context.Products.AnyAsync())
        {
            return; // Database already seeded
        }

        // Seed products
        var products = new List<Product>
        {
            new Product
            {
                Name = "Laptop",
                Description = "High-performance laptop for work and gaming",
                Price = 999.99m,
                ImageUrl = "https://via.placeholder.com/300x200?text=Laptop",
                StockQuantity = 10
            },
            new Product
            {
                Name = "Wireless Mouse",
                Description = "Ergonomic wireless mouse with long battery life",
                Price = 29.99m,
                ImageUrl = "https://via.placeholder.com/300x200?text=Mouse",
                StockQuantity = 50
            },
            new Product
            {
                Name = "Mechanical Keyboard",
                Description = "RGB mechanical keyboard with cherry switches",
                Price = 129.99m,
                ImageUrl = "https://via.placeholder.com/300x200?text=Keyboard",
                StockQuantity = 30
            },
            new Product
            {
                Name = "4K Monitor",
                Description = "27-inch 4K UHD monitor with HDR support",
                Price = 399.99m,
                ImageUrl = "https://via.placeholder.com/300x200?text=Monitor",
                StockQuantity = 15
            },
            new Product
            {
                Name = "Wireless Headphones",
                Description = "Noise-cancelling wireless headphones",
                Price = 199.99m,
                ImageUrl = "https://via.placeholder.com/300x200?text=Headphones",
                StockQuantity = 25
            }
        };

        context.Products.AddRange(products);
        await context.SaveChangesAsync();
    }
}

