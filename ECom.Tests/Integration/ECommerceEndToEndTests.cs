using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using ECom.DTOs;

namespace ECom.Tests.Integration;

public class ECommerceEndToEndTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public ECommerceEndToEndTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
    }

    private void SetBearer(string token) =>
        _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

    [Fact]
    public async Task FullCustomerAndAdminLifecycle_WorksEndToEnd()
    {
        // 1. Register Admin & Customer
        var adminReg = await _client.PostAsJsonAsync("/api/auth/register", new
        {
            fullName = "Admin User",
            email = "admin@ecom.test",
            password = "Password@123",
            role = "Admin"
        });
        adminReg.EnsureSuccessStatusCode();
        var adminAuth = await adminReg.Content.ReadFromJsonAsync<AuthResponse>();

        var custReg = await _client.PostAsJsonAsync("/api/auth/register", new
        {
            fullName = "Customer User",
            email = "customer@ecom.test",
            password = "Password@123",
            role = "Customer"
        });
        custReg.EnsureSuccessStatusCode();
        var custAuth = await custReg.Content.ReadFromJsonAsync<AuthResponse>();

        // 2. Customer forbidden from Admin endpoints (403 Forbidden)
        SetBearer(custAuth!.Token);
        var forbiddenRes = await _client.GetAsync("/api/dashboard/summary");
        Assert.Equal(HttpStatusCode.Forbidden, forbiddenRes.StatusCode);

        // 3. Admin creates Category & Product with StockQuantity = 5
        SetBearer(adminAuth!.Token);
        var catRes = await _client.PostAsJsonAsync("/api/categories", new { name = "Laptops", description = "Workstations" });
        catRes.EnsureSuccessStatusCode();
        var category = await catRes.Content.ReadFromJsonAsync<CategoryResponse>();

        var prodRes = await _client.PostAsJsonAsync("/api/products", new
        {
            name = "ThinkPad X1",
            description = "Ultra-light",
            price = 1500m,
            stockQuantity = 5,
            categoryId = category!.Id
        });
        prodRes.EnsureSuccessStatusCode();
        var product = await prodRes.Content.ReadFromJsonAsync<ProductResponse>();

        // 4. Customer searches product, adds 2 to cart, and completes checkout
        SetBearer(custAuth.Token);
        var searchRes = await _client.GetFromJsonAsync<PagedResult<ProductResponse>>("/api/products/search?search=ThinkPad");
        Assert.Single(searchRes!.Items);

        var cartRes = await _client.PostAsJsonAsync("/api/cart/items", new { productId = product!.Id, quantity = 2 });
        cartRes.EnsureSuccessStatusCode();

        var checkoutRes = await _client.PostAsJsonAsync("/api/orders/checkout", new
        {
            fullName = "Customer User",
            phoneNumber = "9876543210",
            streetAddress = "100 Marina Beach Rd",
            city = "Chennai",
            postalCode = "600001",
            paymentMethod = "Card"
        });
        checkoutRes.EnsureSuccessStatusCode();
        var order = await checkoutRes.Content.ReadFromJsonAsync<OrderResponse>();
        Assert.Equal(3000m, order!.TotalAmount);
        Assert.Equal("Confirmed", order.OrderStatus);

        // 5. Verify Admin Dashboard & Inventory reflect deducted stock (5 - 2 = 3)
        SetBearer(adminAuth.Token);
        var summary = await _client.GetFromJsonAsync<DashboardSummaryResponse>("/api/dashboard/summary");
        Assert.Equal(3000m, summary!.TotalSales);
        Assert.Equal(1, summary.LowStockCount); // 3 <= ReorderLevel(5)
    }

    [Fact]
    public async Task ProtectedEndpoints_WithoutToken_ReturnUnauthorized()
    {
        _client.DefaultRequestHeaders.Authorization = null;
        var response = await _client.GetAsync("/api/cart");
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }
}