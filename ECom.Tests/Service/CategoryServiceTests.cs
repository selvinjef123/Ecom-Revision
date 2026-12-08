using ECom.DTOs;
using ECom.Entities;
using ECom.Repositories;
using ECom.Services;
using Moq;

namespace ECom.Tests.Services;

public class CategoryServiceTests
{
    private readonly Mock<ICategoryRepository> _repoMock = new();
    private readonly CategoryService _service;

    public CategoryServiceTests() => _service = new CategoryService(_repoMock.Object);

    [Fact]
    public async Task CreateAsync_WhenDuplicateName_ThrowsInvalidOperationException()
    {
        _repoMock.Setup(r => r.ExistsByNameAsync("Electronics", null)).ReturnsAsync(true);

        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            _service.CreateAsync(new CreateCategoryRequest { Name = "Electronics" }));
    }

    [Fact]
    public async Task CreateAsync_WhenValid_CallsAddAndReturnsDto()
    {
        _repoMock.Setup(r => r.ExistsByNameAsync("Books", null)).ReturnsAsync(false);
        _repoMock.Setup(r => r.AddAsync(It.IsAny<Category>()))
            .ReturnsAsync((Category c) => { c.Id = 5; return c; });

        var result = await _service.CreateAsync(new CreateCategoryRequest { Name = "Books", Description = "Reading" });

        Assert.Equal(5, result.Id);
        Assert.Equal("Books", result.Name);
        _repoMock.Verify(r => r.AddAsync(It.IsAny<Category>()), Times.Once);
    }

    [Fact]
    public async Task DeleteAsync_WhenCategoryHasProducts_ReturnsErrorAndDoesNotDelete()
    {
        var category = new Category { Id = 1, Name = "Tech", Products = new List<Product> { new() { Id = 10 } } };
        _repoMock.Setup(r => r.GetByIdWithProductsAsync(1)).ReturnsAsync(category);

        var (success, error) = await _service.DeleteAsync(1);

        Assert.False(success);
        Assert.Contains("contains products", error);
        _repoMock.Verify(r => r.DeleteAsync(It.IsAny<Category>()), Times.Never);
    }
}