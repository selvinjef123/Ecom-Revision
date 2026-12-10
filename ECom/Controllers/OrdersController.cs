using System.Security.Claims;
using ECom.DTOs;
using ECom.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECom.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _orderService;
    public OrdersController(IOrderService orderService) => _orderService = orderService;

    private int GetUserId()
    {
        var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return int.Parse(sub!);
    }

    [HttpPost("checkout")]
    public async Task<ActionResult<OrderResponse>> Checkout(CheckoutRequest request)
    {
        var (data, error) = await _orderService.CheckoutAsync(GetUserId(), request);
        return error is not null ? BadRequest(new { message = error }) : Ok(data);
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<OrderResponse>>> GetMyOrders() =>
        Ok(await _orderService.GetUserOrdersAsync(GetUserId()));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrderResponse>> GetOrderById(int id)
    {
        var isAdmin = User.IsInRole("Admin");
        var (data, error, forbidden) = await _orderService.GetOrderByIdAsync(GetUserId(), id, isAdmin);
        if (forbidden) return Forbid();
        return error is not null ? NotFound(new { message = error }) : Ok(data);
    }

    [HttpPost("{id:int}/cancel")]
    public async Task<ActionResult<OrderResponse>> CancelOrder(int id)
    {
        var (data, error, forbidden) = await _orderService.CancelOrderAsync(GetUserId(), id);
        if (forbidden) return Forbid();
        return error is not null ? BadRequest(new { message = error }) : Ok(data);
    }

    [HttpPatch("{id:int}/status")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<OrderResponse>> UpdateStatus(int id, UpdateOrderStatusRequest request)
    {
        var (data, error) = await _orderService.UpdateOrderStatusAsync(id, request.Status);
        return error is not null ? BadRequest(new { message = error }) : Ok(data);
    }
}