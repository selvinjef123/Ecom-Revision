using System.Security.Claims;
using ECom.DTOs;
using ECom.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECom.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CartController : ControllerBase
{
    private readonly ICartService _cartService;
    public CartController(ICartService cartService) => _cartService = cartService;

    private int GetUserId()
    {
        var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return int.Parse(sub!);
    }

    [HttpGet]
    public async Task<ActionResult<CartResponse>> GetCart() =>
        Ok(await _cartService.GetCartAsync(GetUserId()));

    [HttpPost("items")]
    public async Task<ActionResult<CartResponse>> AddItem(AddToCartRequest request)
    {
        var (data, error) = await _cartService.AddItemAsync(GetUserId(), request);
        return error is not null ? BadRequest(new { message = error }) : Ok(data);
    }

    [HttpPut("items/{itemId:int}")]
    public async Task<ActionResult<CartResponse>> UpdateItem(int itemId, UpdateCartItemRequest request)
    {
        var (data, error) = await _cartService.UpdateItemQuantityAsync(GetUserId(), itemId, request.Quantity);
        return error is not null ? BadRequest(new { message = error }) : Ok(data);
    }

    [HttpDelete("items/{itemId:int}")]
    public async Task<ActionResult<CartResponse>> RemoveItem(int itemId)
    {
        var (data, error) = await _cartService.RemoveItemAsync(GetUserId(), itemId);
        return error is not null ? NotFound(new { message = error }) : Ok(data);
    }

    [HttpDelete]
    public async Task<IActionResult> ClearCart()
    {
        await _cartService.ClearCartAsync(GetUserId());
        return NoContent();
    }
}