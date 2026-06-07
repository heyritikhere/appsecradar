using Microsoft.AspNetCore.Mvc;
using AppSecRadar.Server.Models;
using AppSecRadar.Server.Services;

namespace AppSecRadar.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HeadersController : ControllerBase
{
    private readonly IHeadersAnalyzerService _service;

    public HeadersController(IHeadersAnalyzerService service) => _service = service;

    [HttpPost("analyze")]
    public async Task<IActionResult> Analyze([FromBody] HeadersAnalysisRequest request)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        if (!Uri.TryCreate(request.Url, UriKind.Absolute, out var uri) ||
            (uri.Scheme != "http" && uri.Scheme != "https"))
        {
            return BadRequest(new { error = "URL must be a valid http or https URL." });
        }

        try
        {
            var result = await _service.AnalyzeAsync(request);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }
}
