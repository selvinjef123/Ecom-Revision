using ECom.DTOs;
using ECom.Entities;
using ECom.Repositories;
using ECom.Services;
using Moq;

namespace ECom.Tests.Services;

public class ProductServiceTests
{
    private readonly Mock<IProductRepository> _productRepoMock = new();
    private readonly Mock<ICategoryRepository> _categoryRepoMock = new();
    private readonly ProductService _service;

    public ProductServiceTests() =>
        _service = new ProductService(_productRepoMock.Object, _categoryRepoMock.Object);

    [Fact]
    public async Task CreateAsync_WhenCategoryMissing_ReturnsValidationError()
    {
        _categoryRepoMock.Setup(r => r.GetByIdWithProductsAsync(99)).ReturnsAsync((Category?)null);

        var (data, error) = await _service.CreateAsync(new CreateProductRequest
        {
            Name = "Laptop",
            Price = 1200m,
            CategoryId = 99
        });

        Assert.Null(data);
        Assert.Equal("Selected category does not exist.", error);
        _productRepoMock.Verify(r => r.AddAsync(It.IsAny<Product>()), Times.Never);
    }

    [Fact]
    public async Task CreateAsync_WhenValid_ReturnsProductWithJoinedCategoryName()
    {
        var category = new Category { Id = 2, Name = "Electronics" };
        _categoryRepoMock.Setup(r => r.GetByIdWithProductsAsync(2)).ReturnsAsync(category);
        _productRepoMock.Setup(r => r.AddAsync(It.IsAny<Product>()))
            .ReturnsAsync((Product p) => { p.Id = 15; return p; });

        var (data, error) = await _service.CreateAsync(new CreateProductRequest
        {
            Name = "Mouse",
            Price = 25m,
            CategoryId = 2
        });

        Assert.Null(error);
        Assert.NotNull(data);
        Assert.Equal(15, data.Id);
        Assert.Equal("Electronics", data.CategoryName);
    }
}