using Microsoft.AspNetCore.Mvc;
using AppSecRadar.Server.Models;
using AppSecRadar.Server.Services;

namespace AppSecRadar.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SwaggerController : ControllerBase
{
    private readonly ISwaggerScannerService _service;

    public SwaggerController(ISwaggerScannerService service) => _service = service;

    [HttpPost("scan")]
    public async Task<IActionResult> Scan([FromBody] SwaggerScanRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Url) && string.IsNullOrWhiteSpace(request.JsonContent))
            return BadRequest(new { error = "Provide either a Swagger URL or paste the JSON content." });

        try
        {
            var result = await _service.ScanAsync(request);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }
}
