using ECom.DTOs;
using ECom.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECom.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class InventoryController : ControllerBase
{
    private readonly IInventoryService _inventoryService;
    public InventoryController(IInventoryService inventoryService) => _inventoryService = inventoryService;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<InventoryResponse>>> GetAll() =>
        Ok(await _inventoryService.GetAllAsync());

    [HttpGet("low-stock")]
    public async Task<ActionResult<IEnumerable<InventoryResponse>>> GetLowStock() =>
        Ok(await _inventoryService.GetLowStockAsync());

    [HttpGet("out-of-stock")]
    public async Task<ActionResult<IEnumerable<InventoryResponse>>> GetOutOfStock() =>
        Ok(await _inventoryService.GetOutOfStockAsync());

    [HttpPatch("{productId:int}/adjust")]
    public async Task<ActionResult<InventoryResponse>> AdjustStock(int productId, AdjustStockRequest request)
    {
        var (data, error) = await _inventoryService.AdjustStockAsync(productId, request);
        return error is not null ? BadRequest(new { message = error }) : Ok(data);
    }
}